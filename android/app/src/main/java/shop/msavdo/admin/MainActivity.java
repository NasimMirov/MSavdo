package shop.msavdo.admin;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.Dialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.text.InputType;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.Menu;
import android.view.MotionEvent;
import android.view.View;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.PopupMenu;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Админка M.Savdo на весь экран и поверх неё — мини-браузер 1688 в плавающем окне.
 * Окно двигается за шапку, растягивается за уголок, есть готовые размеры и пропорции.
 * Кнопка «Импорт» сразу сохраняет товар скрытым черновиком, как расширение Chrome.
 */
public final class MainActivity extends Activity {
  static final String ADMIN = "https://msavdo.shop/?mobile-admin=1";
  static final String MARKET = "https://www.1688.com/";
  static final String API = "https://api.msavdo.shop";
  static final String PARSE_URL = API + "/api/parse-product-html";
  static final String SAVE_URL = API + "/api/admin/products";
  static final String DESKTOP_USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  /** Адреса, cookies которых держат вход в 1688 (вход идёт через Taobao/Alibaba). */
  static final List<String> COOKIE_URLS = Arrays.asList(
      "https://www.1688.com", "https://detail.1688.com", "https://login.1688.com",
      "https://login.taobao.com", "https://www.taobao.com", "https://passport.alibaba.com");
  static final int AMBER = Color.rgb(245, 197, 66);
  static final int DARK = Color.rgb(17, 24, 39);

  final Map<String, String> marketHeaders = Collections.singletonMap("Accept-Language", "ru-RU,ru;q=0.9,zh-CN;q=0.8,en;q=0.7");
  final Handler main = new Handler(Looper.getMainLooper());
  /** Импорт идёт строго по одному товару, чтобы не перегружать сервер. */
  final ExecutorService work = Executors.newSingleThreadExecutor();
  final ExecutorService io = Executors.newSingleThreadExecutor();
  final Queue<String> links = new ArrayDeque<>();
  final Set<String> sentProducts = Collections.synchronizedSet(new HashSet<String>());
  final AtomicInteger pending = new AtomicInteger();
  final Runnable snapshotCookies = () -> io.execute(this::saveCookieSnapshot);

  SharedPreferences prefs;
  FrameLayout root;
  LinearLayout panel;
  WebView adminWeb, marketWeb;
  TextView status, translateToggle, fab;
  Button importButton, nextButton;
  Dialog popupDialog;
  String captureJs, translateJs;
  boolean automatic, queueArmed, marketLoaded, capturing;

  // Окно: доли от экрана, чтобы после поворота оно оставалось на своём месте.
  float gx, gy, gw, gh;
  boolean fullScreen;
  float touchStartX, touchStartY;
  int startX, startY, startW, startH;
  boolean moved;
  long lastHeaderTap;

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    prefs = getSharedPreferences("msavdo", MODE_PRIVATE);
    captureJs = readAsset("capture.js");
    translateJs = readAsset("translate.js");
    CookieManager.getInstance().setAcceptCookie(true);
    restoreCookieSnapshot();
    loadGeometry();

    root = new FrameLayout(this);
    root.setBackgroundColor(Color.WHITE);
    // Android 15 рисует приложение под системными панелями — отступаем от них и от клавиатуры.
    root.setOnApplyWindowInsetsListener((v, insets) -> {
      v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
          insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
      return insets.consumeSystemWindowInsets();
    });

    adminWeb = createAdminWeb();
    root.addView(adminWeb, new FrameLayout.LayoutParams(-1, -1));

    panel = createPanel();
    panel.setVisibility(View.GONE);
    root.addView(panel, new FrameLayout.LayoutParams(dp(300), dp(420), Gravity.TOP | Gravity.START));

    fab = createFab();
    FrameLayout.LayoutParams fabParams = new FrameLayout.LayoutParams(dp(60), dp(60), Gravity.BOTTOM | Gravity.END);
    fabParams.setMargins(0, 0, dp(14), dp(92));
    root.addView(fab, fabParams);

    root.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
      if (r - l != or - ol || b - t != ob - ot) main.post(this::applyGeometry);
    });
    setContentView(root);

    Bundle adminState = state == null ? null : state.getBundle("admin");
    if (adminState == null || adminWeb.restoreState(adminState) == null) adminWeb.loadUrl(ADMIN);
    if (state != null && state.getBoolean("panel")) showPanel();
  }

  // ---------- Админка ----------

  WebView createAdminWeb() {
    WebView web = new WebView(this);
    configure(web);
    web.addJavascriptInterface(new AdminBridge(), "MSavdoApp");
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onCreateWindow(WebView source, boolean isDialog, boolean isUserGesture, android.os.Message resultMsg) {
        return openLoginPopup(resultMsg);
      }
    });
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        String scheme = uri.getScheme(), url = uri.toString();
        if ("tg".equalsIgnoreCase(scheme) || "telegram".equalsIgnoreCase(scheme)) {
          openTelegram(url);
          return true;
        }
        if (market(url)) {
          openInPanel(url);
          return true;
        }
        if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
          try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
          return true;
        }
        return false;
      }
    });
    return web;
  }

  /** Окно входа через Telegram, если сайт открывает его отдельным окном. */
  boolean openLoginPopup(android.os.Message resultMsg) {
    WebView popup = new WebView(this);
    configure(popup);
    Dialog dialog = new Dialog(this);
    popupDialog = dialog;
    dialog.setTitle("Вход через Telegram");
    dialog.setContentView(popup);
    popup.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        String scheme = uri.getScheme();
        if ("tg".equalsIgnoreCase(scheme) || "telegram".equalsIgnoreCase(scheme)) {
          openTelegram(uri.toString());
          return true;
        }
        if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
          try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
          return true;
        }
        return false;
      }
    });
    popup.setWebChromeClient(new WebChromeClient() {
      @Override public void onCloseWindow(WebView window) {
        popup.setWebChromeClient(null);
        dialog.setOnDismissListener(null);
        dialog.dismiss();
        window.destroy();
        if (popupDialog == dialog) popupDialog = null;
      }
    });
    dialog.setOnDismissListener(d -> {
      popup.destroy();
      if (popupDialog == dialog) popupDialog = null;
    });
    dialog.show();
    Window window = dialog.getWindow();
    if (window != null) window.setLayout(-1, -1);
    ((WebView.WebViewTransport) resultMsg.obj).setWebView(popup);
    resultMsg.sendToTarget();
    return true;
  }

  /** Мост только для страницы админки: открыть мини-браузер из окна импорта. */
  final class AdminBridge {
    @JavascriptInterface public void openMarket() {
      main.post(() -> { if (isAdminUrl(adminWeb.getUrl())) showPanel(); });
    }

    @JavascriptInterface public boolean isApp() {
      return true;
    }
  }

  void notifyAdmin() {
    if (isAdminUrl(adminWeb.getUrl())) {
      adminWeb.evaluateJavascript("window.dispatchEvent(new CustomEvent('msavdo:product-imported'))", null);
    }
  }

  // ---------- Окно 1688 ----------

  LinearLayout createPanel() {
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    GradientDrawable background = new GradientDrawable();
    background.setColor(Color.WHITE);
    background.setCornerRadius(dp(14));
    background.setStroke(dp(1), Color.rgb(148, 163, 184));
    box.setBackground(background);
    box.setElevation(dp(18));
    box.setClipToOutline(true);

    LinearLayout header = new LinearLayout(this);
    header.setBackgroundColor(DARK);
    header.setGravity(Gravity.CENTER_VERTICAL);
    TextView back = headerButton("◀", "Назад");
    TextView reload = headerButton("⟳", "Обновить страницу");
    translateToggle = headerButton("RU", "Перевод на русский");
    TextView title = new TextView(this);
    title.setText("⠿ 1688");
    title.setTextColor(Color.rgb(203, 213, 225));
    title.setTextSize(13);
    title.setTypeface(Typeface.DEFAULT_BOLD);
    title.setGravity(Gravity.CENTER);
    title.setSingleLine(true);
    title.setContentDescription("Перетащите, чтобы передвинуть окно. Двойное касание — во весь экран");
    TextView size = headerButton("⤢", "Размер окна");
    TextView more = headerButton("⋯", "Ещё");
    TextView close = headerButton("✕", "Свернуть окно");
    header.addView(back, new LinearLayout.LayoutParams(dp(40), dp(42)));
    header.addView(reload, new LinearLayout.LayoutParams(dp(40), dp(42)));
    header.addView(translateToggle, new LinearLayout.LayoutParams(dp(40), dp(42)));
    header.addView(title, new LinearLayout.LayoutParams(0, dp(42), 1));
    header.addView(size, new LinearLayout.LayoutParams(dp(40), dp(42)));
    header.addView(more, new LinearLayout.LayoutParams(dp(40), dp(42)));
    header.addView(close, new LinearLayout.LayoutParams(dp(42), dp(42)));
    header.setOnTouchListener(this::dragPanel);
    box.addView(header, new LinearLayout.LayoutParams(-1, dp(42)));

    status = new TextView(this);
    status.setTextSize(11);
    status.setTextColor(Color.rgb(51, 65, 85));
    status.setBackgroundColor(Color.rgb(241, 245, 249));
    status.setSingleLine(true);
    status.setEllipsize(TextUtils.TruncateAt.END);
    status.setGravity(Gravity.CENTER_VERTICAL);
    status.setPadding(dp(10), 0, dp(10), 0);
    status.setText("Откройте карточку товара и нажмите «Импорт»");
    box.addView(status, new LinearLayout.LayoutParams(-1, dp(24)));

    marketWeb = createMarketWeb();
    box.addView(marketWeb, new LinearLayout.LayoutParams(-1, 0, 1));

    LinearLayout bottom = new LinearLayout(this);
    bottom.setGravity(Gravity.CENTER_VERTICAL);
    bottom.setBackgroundColor(Color.rgb(248, 250, 252));
    bottom.setPadding(dp(6), dp(2), 0, dp(2));
    importButton = new Button(this);
    importButton.setAllCaps(false);
    importButton.setTextSize(14);
    importButton.setTypeface(Typeface.DEFAULT_BOLD);
    importButton.setTextColor(Color.BLACK);
    importButton.setBackgroundTintList(ColorStateList.valueOf(AMBER));
    nextButton = new Button(this);
    nextButton.setAllCaps(false);
    nextButton.setTextSize(12);
    nextButton.setVisibility(View.GONE);
    TextView grip = new TextView(this);
    grip.setText("◢");
    grip.setTextSize(20);
    grip.setTextColor(Color.rgb(100, 116, 139));
    grip.setGravity(Gravity.BOTTOM | Gravity.END);
    grip.setPadding(0, 0, dp(4), dp(2));
    grip.setContentDescription("Потяните, чтобы изменить размер окна");
    grip.setOnTouchListener(this::resizePanel);
    bottom.addView(importButton, new LinearLayout.LayoutParams(0, dp(50), 1));
    bottom.addView(nextButton, new LinearLayout.LayoutParams(-2, dp(50)));
    bottom.addView(grip, new LinearLayout.LayoutParams(dp(38), dp(50)));
    box.addView(bottom, new LinearLayout.LayoutParams(-1, -2));

    back.setOnClickListener(v -> { if (marketWeb.canGoBack()) marketWeb.goBack(); });
    reload.setOnClickListener(v -> marketWeb.reload());
    translateToggle.setOnClickListener(v -> setTranslate(!translateEnabled()));
    size.setOnClickListener(this::sizeMenu);
    more.setOnClickListener(this::moreMenu);
    close.setOnClickListener(v -> hidePanel());
    importButton.setOnClickListener(v -> importCurrent(false));
    nextButton.setOnClickListener(v -> {
      links.poll();
      openNext();
    });
    updateTranslateToggle();
    updateImportState(null);
    return box;
  }

  WebView createMarketWeb() {
    WebView web = new WebView(this);
    configure(web);
    web.getSettings().setJavaScriptCanOpenWindowsAutomatically(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        String scheme = uri.getScheme(), host = uri.getHost(), url = uri.toString();
        if ("http".equalsIgnoreCase(scheme) && host != null && marketDomain(host.toLowerCase(Locale.ROOT))) {
          view.loadUrl("https://" + url.substring(7), marketHeaders);
          return true;
        }
        // Ссылки на приложения Taobao/1688 не открываем — остаёмся в окне.
        return !"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme);
      }

      @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
        updateImportState(url);
      }

      @Override public void doUpdateVisitedHistory(WebView view, String url, boolean isReload) {
        updateImportState(url);
      }

      @Override public void onPageFinished(WebView view, String url) {
        marketPageFinished(view, url);
      }
    });
    return web;
  }

  void marketPageFinished(WebView view, String url) {
    if (!market(url)) return;
    enablePinchZoom(view);
    prefs.edit().putString("market_url", url).apply();
    main.removeCallbacks(snapshotCookies);
    main.postDelayed(snapshotCookies, 1500);
    if (translateEnabled() && is1688(url)) {
      view.evaluateJavascript(translateJs, null);
      main.postDelayed(() -> checkTranslation(url), 8000);
    }
    updateImportState(url);
    if (automatic && queueArmed && productPage(url)) main.postDelayed(() -> importCurrent(true), 700);
  }

  TextView createFab() {
    TextView button = new TextView(this);
    button.setText("1688");
    button.setTextSize(15);
    button.setTypeface(Typeface.DEFAULT_BOLD);
    button.setTextColor(Color.BLACK);
    button.setGravity(Gravity.CENTER);
    GradientDrawable circle = new GradientDrawable();
    circle.setShape(GradientDrawable.OVAL);
    circle.setColor(AMBER);
    circle.setStroke(dp(2), DARK);
    button.setBackground(circle);
    button.setElevation(dp(10));
    button.setClickable(true);
    button.setContentDescription("Открыть мини-браузер 1688");
    button.setOnClickListener(v -> showPanel());
    return button;
  }

  void showPanel() {
    if (!prefs.contains("translate")) askTranslate();
    panel.setVisibility(View.VISIBLE);
    fab.setVisibility(View.GONE);
    applyGeometry();
    if (!marketLoaded) {
      marketLoaded = true;
      String last = prefs.getString("market_url", MARKET);
      marketWeb.loadUrl(market(last) ? last : MARKET, marketHeaders);
    }
  }

  void openInPanel(String url) {
    marketLoaded = true;
    marketWeb.loadUrl(url, marketHeaders);
    showPanel();
  }

  void hidePanel() {
    panel.setVisibility(View.GONE);
    fab.setVisibility(View.VISIBLE);
  }

  // ---------- Размер и положение окна ----------

  boolean dragPanel(View v, MotionEvent e) {
    FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) panel.getLayoutParams();
    switch (e.getActionMasked()) {
      case MotionEvent.ACTION_DOWN:
        touchStartX = e.getRawX();
        touchStartY = e.getRawY();
        startX = lp.leftMargin;
        startY = lp.topMargin;
        moved = false;
        return true;
      case MotionEvent.ACTION_MOVE:
        float dx = e.getRawX() - touchStartX, dy = e.getRawY() - touchStartY;
        if (Math.abs(dx) > dp(6) || Math.abs(dy) > dp(6)) moved = true;
        if (moved && !fullScreen) placePanel(startX + Math.round(dx), startY + Math.round(dy), lp.width, lp.height);
        return true;
      case MotionEvent.ACTION_UP:
        if (moved) {
          if (!fullScreen) saveGeometryFromLayout();
        } else {
          long now = SystemClock.uptimeMillis();
          if (now - lastHeaderTap < 350) {
            fullScreen = !fullScreen;
            applyGeometry();
            saveGeometry();
            lastHeaderTap = 0;
          } else {
            lastHeaderTap = now;
          }
        }
        return true;
      default:
        return true;
    }
  }

  boolean resizePanel(View v, MotionEvent e) {
    FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) panel.getLayoutParams();
    switch (e.getActionMasked()) {
      case MotionEvent.ACTION_DOWN:
        if (fullScreen) {
          fullScreen = false;
          placePanel(0, 0, areaW(), areaH());
        }
        touchStartX = e.getRawX();
        touchStartY = e.getRawY();
        startW = lp.width;
        startH = lp.height;
        return true;
      case MotionEvent.ACTION_MOVE:
        int w = Math.min(startW + Math.round(e.getRawX() - touchStartX), areaW() - lp.leftMargin);
        int h = Math.min(startH + Math.round(e.getRawY() - touchStartY), areaH() - lp.topMargin);
        placePanel(lp.leftMargin, lp.topMargin, w, h);
        return true;
      case MotionEvent.ACTION_UP:
      case MotionEvent.ACTION_CANCEL:
        saveGeometryFromLayout();
        return true;
      default:
        return true;
    }
  }

  void placePanel(int x, int y, int w, int h) {
    int aw = areaW(), ah = areaH();
    if (aw <= 0 || ah <= 0) return;
    w = clamp(w, Math.min(dp(260), aw), aw);
    h = clamp(h, Math.min(dp(220), ah), ah);
    FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) panel.getLayoutParams();
    lp.gravity = Gravity.TOP | Gravity.START;
    lp.width = w;
    lp.height = h;
    lp.leftMargin = clamp(x, 0, aw - w);
    lp.topMargin = clamp(y, 0, ah - h);
    panel.setLayoutParams(lp);
  }

  void applyGeometry() {
    int aw = areaW(), ah = areaH();
    if (aw <= 0 || ah <= 0) return;
    if (fullScreen) {
      FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) panel.getLayoutParams();
      lp.width = -1;
      lp.height = -1;
      lp.leftMargin = 0;
      lp.topMargin = 0;
      panel.setLayoutParams(lp);
      return;
    }
    placePanel(Math.round(gx * aw), Math.round(gy * ah), Math.round(gw * aw), Math.round(gh * ah));
  }

  void setWindow(float x, float y, float w, float h) {
    fullScreen = false;
    gx = x;
    gy = y;
    gw = w;
    gh = h;
  }

  /** Окно заданной пропорции (ширина:высота), максимально крупное и по центру. */
  void setRatio(float ratio) {
    int aw = areaW(), ah = areaH();
    if (aw <= 0 || ah <= 0) return;
    float w = aw * 0.96f, h = w / ratio;
    if (h > ah * 0.92f) {
      h = ah * 0.92f;
      w = h * ratio;
    }
    setWindow((aw - w) / 2f / aw, (ah - h) / 2f / ah, w / aw, h / ah);
  }

  void sizeMenu(View anchor) {
    PopupMenu menu = new PopupMenu(this, anchor);
    String[] items = {"Весь экран", "Окно", "Нижняя половина", "Верхняя половина", "Узкое 9:16", "3:4", "Квадрат 1:1", "4:3", "Широкое 16:9"};
    for (int i = 0; i < items.length; i++) menu.getMenu().add(Menu.NONE, i, i, items[i]);
    menu.setOnMenuItemClickListener(item -> {
      switch (item.getItemId()) {
        case 0: fullScreen = true; break;
        case 1: fullScreen = false; break;
        case 2: setWindow(0, 0.5f, 1, 0.5f); break;
        case 3: setWindow(0, 0, 1, 0.5f); break;
        case 4: setRatio(9f / 16f); break;
        case 5: setRatio(3f / 4f); break;
        case 6: setRatio(1f); break;
        case 7: setRatio(4f / 3f); break;
        default: setRatio(16f / 9f); break;
      }
      applyGeometry();
      if (!fullScreen) saveGeometryFromLayout();
      else saveGeometry();
      return true;
    });
    menu.show();
  }

  void moreMenu(View anchor) {
    PopupMenu menu = new PopupMenu(this, anchor);
    String[] items = {"Очередь ссылок…", "Главная 1688", "Крупнее", "Мельче", "Масштаб 100%", "Открыть админку", "Выйти из аккаунта 1688"};
    for (int i = 0; i < items.length; i++) menu.getMenu().add(Menu.NONE, i, i, items[i]);
    menu.setOnMenuItemClickListener(item -> {
      switch (item.getItemId()) {
        case 0: queueDialog(); break;
        case 1: marketWeb.loadUrl(MARKET, marketHeaders); break;
        case 2: marketWeb.zoomIn(); break;
        case 3: marketWeb.zoomOut(); break;
        case 4: marketWeb.zoomBy(1f / marketWeb.getScale()); break;
        case 5: hidePanel(); break;
        default:
          new AlertDialog.Builder(this).setTitle("Выйти из аккаунта 1688?")
              .setMessage("Чтобы снова импортировать, придётся войти в 1688 заново.")
              .setNegativeButton("Отмена", null)
              .setPositiveButton("Выйти", (d, w) -> logout1688()).show();
          break;
      }
      return true;
    });
    menu.show();
  }

  void loadGeometry() {
    gx = prefs.getFloat("gx", 0f);
    gy = prefs.getFloat("gy", 0.3f);
    gw = prefs.getFloat("gw", 1f);
    gh = prefs.getFloat("gh", 0.7f);
    fullScreen = prefs.getBoolean("full", false);
  }

  void saveGeometryFromLayout() {
    FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) panel.getLayoutParams();
    int aw = areaW(), ah = areaH();
    if (aw <= 0 || ah <= 0 || lp.width <= 0 || lp.height <= 0) return;
    setWindow(lp.leftMargin / (float) aw, lp.topMargin / (float) ah, lp.width / (float) aw, lp.height / (float) ah);
    saveGeometry();
  }

  void saveGeometry() {
    prefs.edit().putFloat("gx", gx).putFloat("gy", gy).putFloat("gw", gw).putFloat("gh", gh).putBoolean("full", fullScreen).apply();
  }

  int areaW() { return root.getWidth() - root.getPaddingLeft() - root.getPaddingRight(); }

  int areaH() { return root.getHeight() - root.getPaddingTop() - root.getPaddingBottom(); }

  static int clamp(int value, int min, int max) { return Math.max(min, Math.min(max, value)); }

  // ---------- Русский язык ----------

  boolean translateEnabled() { return prefs.getBoolean("translate", false); }

  void askTranslate() {
    new AlertDialog.Builder(this).setTitle("Показывать 1688 на русском?")
        .setMessage("Страницы 1688 будут переводиться Google Переводчиком: Google получит текст открытых страниц 1688. Переключить можно кнопкой RU в шапке окна.")
        .setCancelable(false)
        .setNegativeButton("Оставить китайский", (d, w) -> setTranslate(false))
        .setPositiveButton("На русском", (d, w) -> setTranslate(true)).show();
  }

  void setTranslate(boolean on) {
    prefs.edit().putBoolean("translate", on).apply();
    updateTranslateToggle();
    String url = marketWeb.getUrl();
    if (on) {
      if (is1688(url)) {
        setStatus("Перевожу страницу на русский…");
        marketWeb.evaluateJavascript(translateJs, null);
        main.postDelayed(() -> checkTranslation(url), 8000);
      }
    } else {
      CookieManager cookies = CookieManager.getInstance();
      cookies.setCookie("https://www.1688.com", "googtrans=; Max-Age=0; Domain=.1688.com; Path=/");
      String host = url == null ? null : Uri.parse(url).getHost();
      if (host != null) cookies.setCookie("https://" + host, "googtrans=; Max-Age=0; Path=/");
      io.execute(cookies::flush);
      if (is1688(url)) marketWeb.reload();
      setStatus("Перевод выключен");
    }
  }

  void checkTranslation(String url) {
    if (!translateEnabled() || url == null || !url.equals(marketWeb.getUrl())) return;
    marketWeb.evaluateJavascript("window.__msavdoTranslateFailed?'failed':window.__msavdoTranslateApplied?'ok':'wait'", result -> {
      if ("\"failed\"".equals(result)) setStatus("Google Переводчик не ответил — страница осталась на китайском");
    });
  }

  void updateTranslateToggle() {
    boolean on = translateEnabled();
    translateToggle.setText(on ? "RU" : "中");
    translateToggle.setTextColor(on ? AMBER : Color.rgb(203, 213, 225));
    translateToggle.setContentDescription(on ? "Перевод включён, нажмите чтобы выключить" : "Перевод выключен, нажмите чтобы включить");
  }

  // ---------- Импорт ----------

  void updateImportState(String url) {
    if (importButton == null) return;
    boolean product = productPage(url);
    boolean sent = product && sentProducts.contains(productKey(url));
    importButton.setEnabled(product && !capturing && !sent);
    importButton.setText(capturing ? "Читаю страницу…" : sent ? "✓ Товар отправлен" : product ? "＋ Импорт в M.Savdo" : "Откройте карточку товара");
    nextButton.setVisibility(links.isEmpty() ? View.GONE : View.VISIBLE);
    nextButton.setText("Далее ▶ " + links.size());
  }

  void importCurrent(boolean fromQueue) {
    String url = marketWeb.getUrl();
    if (!productPage(url) || capturing) return;
    if (fromQueue) {
      // Страница может сообщить о загрузке дважды — товар из очереди берём один раз.
      if (!automatic || !queueArmed) return;
      queueArmed = false;
    }
    String key = productKey(url);
    if (sentProducts.contains(key)) {
      setStatus("Этот товар уже отправлен");
      if (fromQueue) advanceQueue();
      return;
    }
    if (!hasAdminSession()) {
      automatic = false;
      new AlertDialog.Builder(this).setTitle("Нужен вход в админку")
          .setMessage("Сначала войдите в админку M.Savdo через Telegram, потом вернитесь к 1688.")
          .setNegativeButton("Позже", null)
          .setPositiveButton("Открыть админку", (d, w) -> {
            hidePanel();
            adminWeb.loadUrl(ADMIN);
          }).show();
      return;
    }
    capturing = true;
    updateImportState(url);
    marketWeb.evaluateJavascript(captureJs, value -> {
      capturing = false;
      try {
        JSONObject page = new JSONObject(new JSONArray("[" + value + "]").getString(0));
        String captured = page.optString("url", "");
        if (!url.equals(marketWeb.getUrl()) || !url.equals(captured) || !productPage(captured)) throw new JSONException("page changed");
        sentProducts.add(key);
        int inWork = pending.incrementAndGet();
        setStatus(inWork > 1 ? "Отправлено · товаров в работе: " + inWork : "Анализирую товар…");
        work.execute(() -> importProduct(page, key));
        if (fromQueue) advanceQueue();
      } catch (JSONException e) {
        automatic = false;
        setStatus("Не удалось прочитать страницу — нажмите «Импорт» ещё раз");
      }
      updateImportState(marketWeb.getUrl());
    });
  }

  /** Анализ на сервере и сохранение скрытым черновиком — без лишних вопросов, как в расширении. */
  void importProduct(JSONObject page, String key) {
    try {
      String cookie = adminCookie();
      String html = page.optString("html", "");
      if (html.length() < 10 || html.length() > 2_000_000) throw new UserError("Страница пустая или слишком большая");
      JSONObject parse = new JSONObject();
      parse.put("html_code", html);
      parse.put("original_link", page.optString("url", ""));
      parse.put("manual_title", page.optString("title", ""));
      parse.put("images", page.optJSONArray("images") != null ? page.optJSONArray("images") : new JSONArray());
      parse.put("video_urls", page.optJSONArray("video_urls") != null ? page.optJSONArray("video_urls") : new JSONArray());
      parse.put("weight_kg", 0.5);
      parse.put("delivery_type", "order");
      parse.put("save_to_catalog", false);
      JSONObject response = postJson(PARSE_URL, parse, cookie, "Ошибка анализа");
      JSONObject product = response.optJSONObject("product");
      if (product == null) throw new UserError("Сервер не вернул карточку товара");
      String title = product.optString("title", "Товар");
      if (response.optBoolean("duplicate")) {
        finishImport("Уже есть в M.Savdo: " + title, false);
        return;
      }
      JSONObject save = new JSONObject();
      save.put("title", title);
      save.put("description", product.optString("description", ""));
      int categoryId = product.optInt("category_id", 0);
      if (categoryId > 0) save.put("category_id", categoryId);
      save.put("weight_kg", product.optDouble("weight_kg", 0.5));
      save.put("specifications", product.optJSONArray("specifications"));
      save.put("variants", product.optJSONArray("variants"));
      save.put("images", product.optJSONArray("images"));
      save.put("main_image", product.optString("main_image", ""));
      save.put("original_link", page.optString("url", ""));
      save.put("delivery_type", product.optString("delivery_type", "order"));
      save.put("status", "draft");
      postJson(SAVE_URL, save, cookie, "Ошибка сохранения");
      finishImport("✓ Черновик добавлен: " + title, true);
    } catch (Exception e) {
      sentProducts.remove(key);
      String message = e instanceof UserError ? e.getMessage()
          : e instanceof IOException ? "Нет связи с сервером M.Savdo" : "Не удалось импортировать товар";
      main.post(() -> {
        automatic = false;
        setStatus("✕ " + message);
        toast(message);
        updateImportState(marketWeb.getUrl());
      });
    } finally {
      pending.decrementAndGet();
    }
  }

  void finishImport(String message, boolean imported) {
    main.post(() -> {
      int left = pending.get();
      setStatus(left > 0 ? message + " · ещё в работе: " + left : message);
      Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
      if (imported) notifyAdmin();
      updateImportState(marketWeb.getUrl());
    });
  }

  JSONObject postJson(String url, JSONObject body, String cookie, String fallbackError) throws Exception {
    HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
    try {
      connection.setRequestMethod("POST");
      connection.setConnectTimeout(20000);
      connection.setReadTimeout(90000);
      connection.setDoOutput(true);
      connection.setRequestProperty("Content-Type", "application/json");
      connection.setRequestProperty("Cookie", cookie);
      byte[] data = body.toString().getBytes(StandardCharsets.UTF_8);
      connection.setFixedLengthStreamingMode(data.length);
      try (OutputStream output = connection.getOutputStream()) { output.write(data); }
      int code = connection.getResponseCode();
      InputStream input = code >= 400 ? connection.getErrorStream() : connection.getInputStream();
      String text = input == null ? "" : readAll(input);
      if (code == 401) throw new UserError("Сессия админки истекла — войдите в админку заново");
      JSONObject response;
      try {
        response = new JSONObject(text);
      } catch (JSONException e) {
        throw new UserError(fallbackError + " (код " + code + ")");
      }
      if (code < 200 || code >= 300 || !response.optBoolean("success")) {
        throw new UserError(response.optString("error", response.optString("message", fallbackError)));
      }
      return response;
    } finally {
      connection.disconnect();
    }
  }

  static final class UserError extends Exception {
    UserError(String message) { super(message); }
  }

  boolean hasAdminSession() {
    String cookie = CookieManager.getInstance().getCookie(API);
    return cookie != null && cookie.contains("__Host-msavdo_admin=");
  }

  String adminCookie() throws UserError {
    String cookie = CookieManager.getInstance().getCookie(API);
    if (cookie == null || !cookie.contains("__Host-msavdo_admin=")) throw new UserError("Сначала войдите в админку через Telegram");
    return cookie;
  }

  // ---------- Очередь ссылок ----------

  void queueDialog() {
    EditText input = new EditText(this);
    input.setHint("Ссылки на товары, по одной в строке");
    input.setMinLines(5);
    input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_VARIATION_URI);
    new AlertDialog.Builder(this).setTitle("Очередь импорта")
        .setMessage("Каждый товар откроется и сразу сохранится скрытым черновиком.")
        .setView(input)
        .setNegativeButton("Отмена", null)
        .setPositiveButton("Начать", (d, w) -> {
          Set<String> found = new LinkedHashSet<>();
          for (String line : input.getText().toString().split("[\\s,;]+")) {
            String url = line.trim();
            if (productPage(url)) found.add(url);
          }
          links.clear();
          links.addAll(found);
          if (links.isEmpty()) {
            toast("Добавьте ссылки на карточки товаров 1688");
            return;
          }
          openNext();
        }).show();
  }

  void openNext() {
    String url = links.peek();
    if (url == null) {
      automatic = false;
      setStatus("Очередь закончилась");
      updateImportState(marketWeb.getUrl());
      return;
    }
    automatic = true;
    queueArmed = true;
    setStatus("Открываю товар из очереди · осталось " + links.size());
    marketWeb.loadUrl(url, marketHeaders);
    updateImportState(url);
  }

  void advanceQueue() {
    links.poll();
    if (links.isEmpty()) {
      automatic = false;
      updateImportState(marketWeb.getUrl());
    } else {
      main.postDelayed(this::openNext, 900);
    }
  }

  // ---------- Вход в 1688 не теряется ----------

  /** Копия cookies 1688/Taobao: если WebView их потеряет, при запуске они вернутся. */
  void saveCookieSnapshot() {
    try {
      CookieManager cookies = CookieManager.getInstance();
      cookies.flush();
      JSONObject snapshot = new JSONObject();
      for (String url : COOKIE_URLS) {
        String value = cookies.getCookie(url);
        if (value != null && !value.isEmpty()) snapshot.put(url, value);
      }
      prefs.edit().putString("cookie_snapshot", snapshot.toString()).apply();
    } catch (Exception ignored) {
    }
  }

  void restoreCookieSnapshot() {
    String raw = prefs.getString("cookie_snapshot", null);
    if (raw == null) return;
    try {
      CookieManager cookies = CookieManager.getInstance();
      JSONObject snapshot = new JSONObject(raw);
      int restored = 0;
      Iterator<String> urls = snapshot.keys();
      while (urls.hasNext()) {
        String url = urls.next();
        if (!COOKIE_URLS.contains(url)) continue;
        Set<String> present = cookieNames(cookies.getCookie(url));
        String domain = "." + registrableDomain(Uri.parse(url).getHost());
        for (String pair : snapshot.getString(url).split(";")) {
          pair = pair.trim();
          int eq = pair.indexOf('=');
          if (eq <= 0) continue;
          String name = pair.substring(0, eq).trim();
          if (present.contains(name)) continue;
          if (name.startsWith("__Host-")) cookies.setCookie(url, pair + "; Path=/; Secure; Max-Age=31536000");
          else cookies.setCookie(url, pair + "; Domain=" + domain + "; Path=/; Max-Age=31536000; Secure; SameSite=None");
          present.add(name);
          restored++;
        }
      }
      if (restored > 0) io.execute(cookies::flush);
    } catch (Exception ignored) {
    }
  }

  void logout1688() {
    CookieManager cookies = CookieManager.getInstance();
    for (String url : COOKIE_URLS) {
      String domain = "." + registrableDomain(Uri.parse(url).getHost());
      for (String name : cookieNames(cookies.getCookie(url))) {
        cookies.setCookie(url, name + "=; Max-Age=0; Path=/");
        cookies.setCookie(url, name + "=; Max-Age=0; Path=/; Domain=" + domain);
      }
    }
    prefs.edit().remove("cookie_snapshot").apply();
    io.execute(cookies::flush);
    marketWeb.clearHistory();
    marketWeb.loadUrl(MARKET, marketHeaders);
    setStatus("Вы вышли из аккаунта 1688");
  }

  static Set<String> cookieNames(String header) {
    Set<String> names = new HashSet<>();
    if (header == null) return names;
    for (String pair : header.split(";")) {
      int eq = pair.indexOf('=');
      if (eq > 0) names.add(pair.substring(0, eq).trim());
    }
    return names;
  }

  static String registrableDomain(String host) {
    if (host == null) return "";
    String[] parts = host.split("\\.");
    return parts.length <= 2 ? host : parts[parts.length - 2] + "." + parts[parts.length - 1];
  }

  // ---------- Общее ----------

  void configure(WebView web) {
    WebSettings settings = web.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setDatabaseEnabled(true);
    settings.setLoadsImagesAutomatically(true);
    settings.setSupportZoom(true);
    settings.setBuiltInZoomControls(true);
    settings.setDisplayZoomControls(false);
    settings.setUseWideViewPort(true);
    settings.setLoadWithOverviewMode(false);
    settings.setCacheMode(WebSettings.LOAD_DEFAULT);
    settings.setJavaScriptCanOpenWindowsAutomatically(true);
    settings.setUserAgentString(DESKTOP_USER_AGENT);
    CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
  }

  void enablePinchZoom(WebView view) {
    view.evaluateJavascript("(function(){var m=document.querySelector('meta[name=viewport]');if(!m){m=document.createElement('meta');m.name='viewport';document.head&&document.head.appendChild(m);}if(m)m.setAttribute('content','width=device-width,initial-scale=1,maximum-scale=5,minimum-scale=0.25,user-scalable=yes');})()", null);
  }

  TextView headerButton(String text, String description) {
    TextView button = new TextView(this);
    button.setText(text);
    button.setTextSize(17);
    button.setTextColor(Color.WHITE);
    button.setGravity(Gravity.CENTER);
    button.setClickable(true);
    button.setFocusable(true);
    button.setContentDescription(description);
    TypedValue ripple = new TypedValue();
    if (getTheme().resolveAttribute(android.R.attr.selectableItemBackgroundBorderless, ripple, true)) {
      button.setBackgroundResource(ripple.resourceId);
    }
    return button;
  }

  void setStatus(String text) {
    if (status != null) status.setText(text);
  }

  void openTelegram(String raw) {
    try {
      Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(raw));
      intent.setPackage("org.telegram.messenger");
      startActivity(intent);
    } catch (Exception e) {
      try {
        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(raw)));
      } catch (Exception ignored) {
        toast("Установите Telegram для подтверждения входа");
      }
    }
  }

  String readAsset(String name) {
    try (InputStream input = getAssets().open(name)) {
      return readAll(input);
    } catch (IOException e) {
      throw new IllegalStateException("Нет файла " + name, e);
    }
  }

  static String readAll(InputStream input) throws IOException {
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    byte[] buffer = new byte[8192];
    int count;
    while ((count = input.read(buffer)) > 0) output.write(buffer, 0, count);
    return new String(output.toByteArray(), StandardCharsets.UTF_8);
  }

  int dp(int n) { return (int) (n * getResources().getDisplayMetrics().density); }

  static boolean isAdminUrl(String url) {
    if (url == null) return false;
    Uri uri = Uri.parse(url);
    String host = uri.getHost();
    return "https".equals(uri.getScheme()) && ("msavdo.shop".equals(host) || "www.msavdo.shop".equals(host));
  }

  static boolean is1688(String url) {
    try {
      String host = new URL(url).getHost().toLowerCase(Locale.ROOT);
      return host.equals("1688.com") || host.endsWith(".1688.com");
    } catch (Exception e) {
      return false;
    }
  }

  static boolean marketDomain(String host) {
    for (String domain : new String[]{"1688.com", "taobao.com", "tmall.com", "alibaba.com", "pinduoduo.com", "yangkeduo.com"}) {
      if (host.equals(domain) || host.endsWith("." + domain)) return true;
    }
    return false;
  }

  static boolean market(String url) {
    try {
      return marketDomain(new URL(url).getHost().toLowerCase(Locale.ROOT));
    } catch (Exception e) {
      return false;
    }
  }

  static boolean productPage(String url) {
    try {
      URL parsed = new URL(url);
      String path = parsed.getPath();
      return marketDomain(parsed.getHost().toLowerCase(Locale.ROOT))
          && (path.matches("(?i).*/offer/\\d+\\.html") || path.matches("(?i).*/product/\\d+/?"));
    } catch (Exception e) {
      return false;
    }
  }

  static String productKey(String url) {
    Uri uri = Uri.parse(url);
    return (uri.getHost() + uri.getPath()).toLowerCase(Locale.ROOT);
  }

  void toast(String message) {
    main.post(() -> Toast.makeText(this, message, Toast.LENGTH_LONG).show());
  }

  @Override public void onBackPressed() {
    if (popupDialog != null && popupDialog.isShowing()) {
      popupDialog.dismiss();
      return;
    }
    if (panel.getVisibility() == View.VISIBLE) {
      if (marketWeb.canGoBack()) marketWeb.goBack();
      else hidePanel();
      return;
    }
    if (adminWeb.canGoBack()) {
      adminWeb.goBack();
      return;
    }
    super.onBackPressed();
  }

  @Override protected void onSaveInstanceState(Bundle out) {
    Bundle adminState = new Bundle();
    adminWeb.saveState(adminState);
    out.putBundle("admin", adminState);
    out.putBoolean("panel", panel.getVisibility() == View.VISIBLE);
    super.onSaveInstanceState(out);
  }

  @Override protected void onPause() {
    io.execute(this::saveCookieSnapshot);
    adminWeb.pauseTimers();
    super.onPause();
  }

  @Override protected void onResume() {
    super.onResume();
    adminWeb.resumeTimers();
  }

  @Override protected void onDestroy() {
    if (popupDialog != null) popupDialog.dismiss();
    main.removeCallbacksAndMessages(null);
    work.shutdownNow();
    io.shutdown();
    adminWeb.destroy();
    marketWeb.destroy();
    super.onDestroy();
  }
}
