import React from 'react';
import { ArrowLeft, CheckCircle2, LockKeyhole } from 'lucide-react';
import { useI18n } from '../i18n';

interface PrivacyViewProps {
  onBack: () => void;
  whatsappPhone: string;
}

interface PrivacySection {
  title: string;
  paragraphs: readonly string[];
  items?: readonly string[];
}

const privacyCopy = {
  ru: {
    label: 'Защита данных',
    title: 'ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ M.SAVDO',
    edition: 'Редакция от 3 декабря 2026 года · Сайт msavdo.shop',
    contactLead: 'Вопросы о данных и просьбы об их удалении:',
    contactWhatsapp: 'WhatsApp',
    confirmation: 'Политика действует для всех посетителей msavdo.shop',
    button: 'Понятно, к товарам',
    sections: [
      {
        title: 'Общие положения',
        paragraphs: [
          'Эта политика объясняет, какие данные получает сайт msavdo.shop (далее — M.Savdo), зачем они нужны, кому передаются и как их удалить.',
          'Регистрации и личных кабинетов для покупателей на сайте нет. Пароли, данные банковских карт и документы на сайте не вводятся и не хранятся.',
        ],
      },
      {
        title: 'Какие данные мы получаем',
        paragraphs: ['Только то, что вы сами вводите, и минимальные технические сведения:'],
        items: [
          'При оформлении заказа — имя, номер телефона, адрес доставки, комментарий и состав заказа.',
          'При отправке отзыва — имя, оценку и текст отзыва.',
          'В форме пожеланий и сообщений об ошибках — только текст, который вы пишете.',
          'При поиске — текст запроса без привязки к вам; при поиске по фото — загруженное изображение.',
          'Технические данные посещения — обезличенный идентификатор, вычисленный из IP-адреса (сам адрес не сохраняется), тип и модель устройства, операционная система, браузер и время посещения.',
        ],
      },
      {
        title: 'Зачем нужны данные',
        paragraphs: [],
        items: [
          'Оформить, подтвердить и доставить заказ, связаться с вами по нему.',
          'Опубликовать отзыв после проверки модератором.',
          'Найти товар по вашему запросу или фото.',
          'Считать посещаемость, улучшать каталог и работу сайта.',
          'Защищать сайт от спама и злоупотреблений.',
        ],
      },
      {
        title: 'Кому передаются данные',
        paragraphs: ['Мы не продаём и не сдаём ваши данные. Они передаются только тем, без кого сайт не работает:'],
        items: [
          'WhatsApp (Meta) — когда вы сами переходите в чат с менеджером, сообщение с заказом отправляется через WhatsApp.',
          'Google (Gemini) — фото при поиске по картинке, чтобы распознать товар. Мы не храним это фото у себя.',
          'Яндекс — рекламный блок на сайте. Яндекс может использовать cookie по своей политике конфиденциальности.',
          'Хостинг и хранилище (Vercel, Vultr, Cloudflare) — на их серверах работает сайт и хранятся его данные. Серверы могут находиться за пределами Таджикистана.',
          'Служба доставки — имя, телефон и адрес, чтобы доставить заказ.',
          'Государственные органы — только в случаях, прямо предусмотренных законодательством Республики Таджикистан.',
        ],
      },
      {
        title: 'Сколько хранятся данные',
        paragraphs: [],
        items: [
          'Заказы — столько, сколько нужно для их выполнения, гарантийных вопросов и учёта.',
          'Подробная статистика посещений — 90 дней, затем остаются только общие обезличенные цифры.',
          'Отзывы — пока они опубликованы или пока вы не попросите их удалить.',
          'Корзина хранится только в вашем браузере, на нашем сервере её нет. Её можно очистить в любой момент.',
        ],
      },
      {
        title: 'Cookie и память браузера',
        paragraphs: [
          'Сайт сохраняет в памяти вашего браузера корзину, выбранный язык и копию каталога для быстрой загрузки. Эти данные не покидают ваше устройство. Рекламный блок Яндекса может устанавливать собственные cookie. Очистить всё можно в настройках браузера.',
        ],
      },
      {
        title: 'Ваши права',
        paragraphs: [
          'Вы можете узнать, какие ваши данные у нас есть, исправить их или попросить удалить заказ или отзыв. Напишите нам в WhatsApp — мы ответим в течение 30 дней.',
        ],
      },
      {
        title: 'Дети',
        paragraphs: ['Сайт не предназначен для детей младше 16 лет, и мы сознательно не собираем их данные.'],
      },
      {
        title: 'Изменения политики',
        paragraphs: ['Новая редакция публикуется на этой странице с новой датой. Она действует с момента публикации.'],
      },
    ] satisfies readonly PrivacySection[],
  },
  tg: {
    label: 'Ҳифзи маълумот',
    title: 'СИЁСАТИ МАХФИЯТИ M.SAVDO',
    edition: 'Таҳрир аз 3 декабри соли 2026 · Сомонаи msavdo.shop',
    contactLead: 'Саволҳо дар бораи маълумот ва дархости нест кардани он:',
    contactWhatsapp: 'WhatsApp',
    confirmation: 'Сиёсат барои ҳамаи меҳмонони msavdo.shop амал мекунад',
    button: 'Фаҳмо, ба молҳо',
    sections: [
      {
        title: 'Муқаррароти умумӣ',
        paragraphs: [
          'Ин сиёсат мефаҳмонад, ки сомонаи msavdo.shop (минбаъд — M.Savdo) кадом маълумотро мегирад, барои чӣ лозим аст, ба кӣ дода мешавад ва чӣ тавр онро нест кардан мумкин аст.',
          'Барои харидорон бақайдгирӣ ва ҳисоби шахсӣ нест. Паролҳо, маълумоти кортҳои бонкӣ ва ҳуҷҷатҳо дар сомона ворид ва нигоҳ дошта намешаванд.',
        ],
      },
      {
        title: 'Кадом маълумотро мегирем',
        paragraphs: ['Танҳо он чизе, ки худатон ворид мекунед, ва маълумоти ҳадди ақали техникӣ:'],
        items: [
          'Ҳангоми фармоиш — ном, рақами телефон, суроғаи расонидан, шарҳ ва таркиби фармоиш.',
          'Ҳангоми фиристодани шарҳ — ном, баҳо ва матни шарҳ.',
          'Дар шакли хоҳишҳо ва хабар дар бораи хатоҳо — танҳо матне, ки менависед.',
          'Ҳангоми ҷустуҷӯ — матни дархост бе алоқа ба шумо; ҳангоми ҷустуҷӯ бо акс — тасвири боршуда.',
          'Маълумоти техникии ташриф — муайянкунандаи беном, ки аз суроғаи IP ҳисоб карда мешавад (худи суроға нигоҳ дошта намешавад), навъ ва модели дастгоҳ, системаи амалиётӣ, браузер ва вақти ташриф.',
        ],
      },
      {
        title: 'Маълумот барои чӣ лозим аст',
        paragraphs: [],
        items: [
          'Барои қабул, тасдиқ ва расонидани фармоиш ва тамос бо шумо оид ба он.',
          'Барои нашри шарҳ пас аз санҷиши модератор.',
          'Барои ёфтани мол аз рӯи дархост ё акси шумо.',
          'Барои ҳисоби ташрифҳо ва беҳтар кардани каталог ва кори сомона.',
          'Барои ҳифзи сомона аз спам ва сӯиистифода.',
        ],
      },
      {
        title: 'Маълумот ба кӣ дода мешавад',
        paragraphs: ['Мо маълумоти шуморо намефурӯшем ва ба иҷора намедиҳем. Он танҳо ба онҳое дода мешавад, ки бе онҳо сомона кор намекунад:'],
        items: [
          'WhatsApp (Meta) — вақте ки худатон ба чат бо менеҷер мегузаред, паём бо фармоиш тавассути WhatsApp фиристода мешавад.',
          'Google (Gemini) — акс ҳангоми ҷустуҷӯ бо тасвир, барои шинохтани мол. Мо ин аксро нигоҳ намедорем.',
          'Яндекс — блоки реклама дар сомона. Яндекс метавонад cookie-ро тибқи сиёсати махфияти худ истифода барад.',
          'Хостинг ва анбор (Vercel, Vultr, Cloudflare) — сомона дар серверҳои онҳо кор мекунад ва маълумоташ нигоҳ дошта мешавад. Серверҳо метавонанд берун аз Тоҷикистон бошанд.',
          'Хадамоти расонидан — ном, телефон ва суроға барои расонидани фармоиш.',
          'Мақомоти давлатӣ — танҳо дар ҳолатҳое, ки қонунгузории Ҷумҳурии Тоҷикистон бевосита пешбинӣ кардааст.',
        ],
      },
      {
        title: 'Маълумот чӣ қадар нигоҳ дошта мешавад',
        paragraphs: [],
        items: [
          'Фармоишҳо — то он даме, ки барои иҷро, масъалаҳои кафолатӣ ва баҳисобгирӣ лозим аст.',
          'Омори муфассали ташрифҳо — 90 рӯз, баъд танҳо рақамҳои умумии беном мемонанд.',
          'Шарҳҳо — то он даме, ки нашр шудаанд ё то дархости нест кардани шумо.',
          'Сабад танҳо дар браузери шумо нигоҳ дошта мешавад, дар сервери мо нест. Онро ҳар вақт тоза кардан мумкин аст.',
        ],
      },
      {
        title: 'Cookie ва хотираи браузер',
        paragraphs: [
          'Сомона дар хотираи браузери шумо сабад, забони интихобшуда ва нусхаи каталогро барои боркунии зуд нигоҳ медорад. Ин маълумот аз дастгоҳи шумо берун намеравад. Блоки рекламаи Яндекс метавонад cookie-ҳои худро гузорад. Ҳамаашро дар танзимоти браузер тоза кардан мумкин аст.',
        ],
      },
      {
        title: 'Ҳуқуқҳои шумо',
        paragraphs: [
          'Шумо метавонед донед, ки кадом маълумоти шумо дар мо ҳаст, онро ислоҳ кунед ё нест кардани фармоиш ё шарҳро дархост намоед. Ба мо дар WhatsApp нависед — дар давоми 30 рӯз ҷавоб медиҳем.',
        ],
      },
      {
        title: 'Кӯдакон',
        paragraphs: ['Сомона барои кӯдакони то 16-сола пешбинӣ нашудааст ва мо дидаю дониста маълумоти онҳоро ҷамъ намекунем.'],
      },
      {
        title: 'Тағйироти сиёсат',
        paragraphs: ['Таҳрири нав дар ҳамин саҳифа бо санаи нав нашр мешавад ва аз лаҳзаи нашр амал мекунад.'],
      },
    ] satisfies readonly PrivacySection[],
  },
  en: {
    label: 'Data protection',
    title: 'M.SAVDO PRIVACY POLICY',
    edition: 'Effective December 3, 2026 · msavdo.shop',
    contactLead: 'Questions about your data and deletion requests:',
    contactWhatsapp: 'WhatsApp',
    confirmation: 'This policy applies to every visitor of msavdo.shop',
    button: 'Got it, show products',
    sections: [
      {
        title: 'Overview',
        paragraphs: [
          'This policy explains what data msavdo.shop (M.Savdo) receives, why it is needed, who it is shared with and how to have it deleted.',
          'Customers do not register or create accounts on the site. Passwords, bank card details and identity documents are never entered or stored on the site.',
        ],
      },
      {
        title: 'Data we receive',
        paragraphs: ['Only what you enter yourself, plus minimal technical details:'],
        items: [
          'When you place an order — your name, phone number, delivery address, comment and the items ordered.',
          'When you post a review — your name, rating and review text.',
          'In the wishes and error report form — only the text you write.',
          'When you search — the search text, not linked to you; for photo search — the image you upload.',
          'Visit details — an anonymous identifier derived from your IP address (the address itself is not stored), device type and model, operating system, browser and time of visit.',
        ],
      },
      {
        title: 'Why we use it',
        paragraphs: [],
        items: [
          'To process, confirm and deliver your order and contact you about it.',
          'To publish your review after moderation.',
          'To find products matching your search or photo.',
          'To count visits and improve the catalog and the site.',
          'To protect the site from spam and abuse.',
        ],
      },
      {
        title: 'Who we share it with',
        paragraphs: ['We do not sell or rent your data. It is shared only with services the site cannot work without:'],
        items: [
          'WhatsApp (Meta) — when you choose to open a chat with a manager, the order message is sent through WhatsApp.',
          'Google (Gemini) — the photo you use for image search, to recognize the product. We do not keep that photo.',
          'Yandex — the ad block on the site. Yandex may use cookies under its own privacy policy.',
          'Hosting and storage (Vercel, Vultr, Cloudflare) — the site runs and keeps its data on their servers, which may be located outside Tajikistan.',
          'Delivery service — your name, phone and address, to deliver the order.',
          'Public authorities — only where the law of the Republic of Tajikistan requires it.',
        ],
      },
      {
        title: 'How long we keep it',
        paragraphs: [],
        items: [
          'Orders — as long as needed to fulfil them, handle warranty questions and keep records.',
          'Detailed visit statistics — 90 days, after which only anonymous totals remain.',
          'Reviews — while they are published or until you ask us to remove them.',
          'Your cart is stored only in your browser, never on our server, and you can clear it at any time.',
        ],
      },
      {
        title: 'Cookies and browser storage',
        paragraphs: [
          'The site keeps your cart, chosen language and a copy of the catalog in your browser storage for faster loading. This data stays on your device. The Yandex ad block may set its own cookies. You can clear all of it in your browser settings.',
        ],
      },
      {
        title: 'Your rights',
        paragraphs: [
          'You can ask what data we hold about you, have it corrected, or have an order or review deleted. Message us on WhatsApp and we will reply within 30 days.',
        ],
      },
      {
        title: 'Children',
        paragraphs: ['The site is not intended for children under 16, and we do not knowingly collect their data.'],
      },
      {
        title: 'Changes to this policy',
        paragraphs: ['A new version is published on this page with a new date and applies from the moment it is published.'],
      },
    ] satisfies readonly PrivacySection[],
  },
} as const;

export const PrivacyView: React.FC<PrivacyViewProps> = ({ onBack, whatsappPhone }) => {
  const { t, language } = useI18n();
  const copy = privacyCopy[language];
  const phoneDigits = whatsappPhone.replace(/[^0-9]/g, '');

  return (
    <div className="anim-rise flex w-full flex-1 flex-col bg-white">
      <header className="border-b-2 border-[#f4c542] bg-black text-white">
        <div className="mx-auto w-full max-w-4xl px-4 pb-6 pt-3 sm:px-8 sm:pb-9 sm:pt-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 text-sm font-semibold text-white transition hover:border-[#f4c542] hover:text-[#f4c542]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t('backToCatalog')}</span>
            </button>
          </div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#f4c542]">
            <LockKeyhole className="h-4 w-4" />
            <span>{copy.label}</span>
          </div>
          <h1 className="font-heading text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{copy.title}</h1>
          <p className="mt-1.5 text-xs text-white/60">{copy.edition}</p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-8 sm:py-10">
          <div className="space-y-6 text-sm leading-relaxed text-slate-700">
            {copy.sections.map((section: PrivacySection, index) => (
              <section key={section.title} className="space-y-2">
                <h2 className="flex items-baseline gap-2.5 text-base font-bold text-slate-900">
                  <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-[#f4c542] px-1.5 text-xs font-black text-black">{index + 1}</span>
                  <span>{section.title}</span>
                </h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph} className="pl-[2.375rem]">{paragraph}</p>)}
                {section.items && <ul className="list-disc space-y-1 pl-[3.5rem]">
                  {section.items.map((item) => <li key={item}>{item}</li>)}
                </ul>}
              </section>
            ))}
          </div>

          <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-700">
            <p>{copy.contactLead}</p>
            <p className="mt-1 font-semibold text-slate-900">
              {copy.contactWhatsapp}:{' '}
              <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noreferrer" className="text-[#b8860b] hover:underline">+{phoneDigits}</a>
              {' · '}
              <a href="https://instagram.com/msavdo_official" target="_blank" rel="noreferrer" className="text-[#b8860b] hover:underline">@msavdo_official</a>
            </p>
          </section>

          <footer className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-5 sm:flex-row">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#b8860b]" />
              <span>{copy.confirmation}</span>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="min-h-11 w-full rounded-xl bg-black px-6 text-sm font-bold text-[#f4c542] shadow-sm transition hover:bg-slate-900 active:scale-[0.99] sm:w-auto"
            >
              {copy.button}
            </button>
          </footer>
      </div>
    </div>
  );
};
