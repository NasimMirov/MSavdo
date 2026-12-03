import React from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, ShieldCheck, ShoppingBasket } from 'lucide-react';
import { useI18n } from '../i18n';
import { apiFetch } from '../api';

interface RulesViewProps {
  onBack: () => void;
  onOpenCart?: () => void;
}

const rulesCopy = {
  ru: {
    label: 'Официальный регламент',
    title: 'ПРАВИЛА ПОКУПКИ И ИСПОЛЬЗОВАНИЯ СЕРВИСА M.SAVDO',
    edition: 'Версия 1.2 · Редакция от декабря 2026 года · Для клиентов в Республике Таджикистан',
    important: 'Особо важный пункт регламента',
    refundTitle: 'ПУНКТ 6. ВОЗВРАТ ДЕНЕЖНЫХ СРЕДСТВ',
    refundIntro: 'Если поставка товара невозможна из-за его отсутствия у производителя, выявленного брака или отмены заказа, возврат производится строго на тот же банковский счёт или карту, с которых клиент оплатил заказ.',
    refundItems: [
      'Перевод на реквизиты третьих лиц, сторонние номера и электронные кошельки запрещён.',
      'Наличные в пункте выдачи в счёт возврата безналичной оплаты не выдаются.',
      'Срок зачисления зависит от банка и обычно составляет от 1 до 5 рабочих банковских дней.',
    ],
    sections: [
      {
        title: 'Общие положения и статус сервиса',
        paragraphs: [
          '1.1. Платформа M.Savdo оказывает услуги по поиску товаров, международной логистике, контролю качества и доставке в Республику Таджикистан.',
          '1.2. Оформление заявки на сайте и переход к диалогу в WhatsApp со спецификацией заказа означает согласие Заказчика с настоящими Правилами (публичной офертой).',
        ],
      },
      {
        title: 'Прозрачное ценообразование в сомони (TJS)',
        paragraphs: [
          '2.1. Все цены на сайте указаны в таджикских сомони (TJS) и являются окончательными для оформления заказа.',
          '2.2. В стоимость включены товар, страхование отправления, таможенное оформление и логистика до пункта выдачи в Таджикистане.',
        ],
      },
      {
        title: 'Сроки обработки и доставки',
        paragraphs: [
          '3.1. Заказ направляется производителю для производства или отгрузки в течение 24 часов после подтверждения спецификации в WhatsApp.',
          '3.2. Ориентировочный срок доставки — от 12 до 35 календарных дней. В редких случаях возможны задержки по причинам, не зависящим от M.Savdo.',
          '3.3. Перевозку товара из Китая до пункта приёма M.Savdo выполняют сотрудничающие с сервисом карго-компании, отвечающие за этот участок доставки.',
        ],
      },
      {
        title: 'Контроль качества',
        paragraphs: [
          '4.1. На международном терминале проверяются артикул (SKU), соответствие выбранным цвету и размеру, целостность упаковки и отсутствие видимых дефектов.',
          '4.2. Если при проверке выявлен дефект, товар заменяется у производителя либо клиенту возвращаются средства согласно пункту 6.',
        ],
      },
      {
        title: 'Оформление заказа через WhatsApp',
        paragraphs: [
          '5.1. Заказ формируется с указанием артикула SKU, цвета, размера и итоговой суммы в сомони (TJS).',
          '5.2. Перед отправкой заказа персональному менеджеру клиент подтверждает согласие с Правилами.',
        ],
      },
      {
        title: 'Товары в наличии в Душанбе',
        paragraphs: [
          '7.1. Товары с отметкой «В наличии» уже находятся в Душанбе. Обычно их передают клиенту в течение 1 дня после подтверждения заказа в WhatsApp.',
          '7.2. Время и способ передачи (доставка или самовывоз) согласовываются с менеджером в WhatsApp.',
        ],
      },
      {
        title: 'Подтверждение, оплата и отмена заказа',
        paragraphs: [
          '8.1. Отправка корзины в WhatsApp — это заявка. Заказ считается принятым после того, как менеджер подтвердит наличие, цену и срок.',
          '8.2. Цена фиксируется в момент подтверждения заказа менеджером и после этого не меняется.',
          '8.3. Пока заказ не передан производителю, его можно отменить без удержаний, сообщив менеджеру в WhatsApp. Возврат оплаты выполняется по пункту 6.',
          '8.4. После передачи заказа производителю отмена невозможна, кроме случаев брака или несоответствия заказу.',
        ],
      },
      {
        title: 'Получение и проверка товара',
        paragraphs: [
          '9.1. При получении проверьте упаковку, комплектность, цвет и размер. Рекомендуем снимать распаковку на видео.',
          '9.2. О браке или несоответствии заказу сообщите менеджеру в WhatsApp в течение 3 дней после получения, приложив фото или видео.',
          '9.3. Оттенок товара на фото может немного отличаться из-за настроек экрана; это не считается несоответствием.',
        ],
      },
      {
        title: 'Персональные данные',
        paragraphs: [
          '10.1. Имя, телефон и адрес нужны только для оформления и доставки заказа и не передаются третьим лицам, кроме служб доставки.',
          '10.2. Чтобы не вводить данные заново, сайт сохраняет их только в вашем браузере на этом устройстве. Их можно удалить, очистив данные сайта в браузере.',
        ],
      },
      {
        title: 'Фото и описания товаров',
        paragraphs: [
          '11.1. Фото и характеристики товаров предоставлены производителями и поставщиками. Если описание расходится со спецификацией, подтверждённой менеджером, действует спецификация.',
          '11.2. Фоновые фотографии растений на сайте взяты с Unsplash и используются по лицензии Unsplash.',
        ],
      },
      {
        title: 'Связь с сервисом',
        paragraphs: [
          '12.1. Все вопросы по заказу, оплате, доставке и возврату решаются через WhatsApp M.Savdo, указанный на сайте.',
          '12.2. M.Savdo может обновлять эти Правила. Для заказа действует редакция, опубликованная на сайте в момент его подтверждения.',
        ],
      },
    ],
    confirmation: 'Правила обязательны для всех пользователей сервиса M.Savdo',
    button: 'Понятно, перейти к товарам',
  },
  tg: {
    label: 'Қоидаҳои расмӣ',
    title: 'ҚОИДАҲОИ ХАРИД ВА ИСТИФОДАИ ХИЗМАТРАСОНИИ M.SAVDO',
    edition: 'Нусхаи 1.2 · Таҳрири декабри соли 2026 · Барои муштариёни Ҷумҳурии Тоҷикистон',
    important: 'Қоидаи махсусан муҳим',
    refundTitle: 'БАНДИ 6. БАРГАРДОНИДАНИ МАБЛАҒ',
    refundIntro: 'Агар мол дастрас набошад, нуқсони истеҳсолӣ ошкор шавад ё фармоиш бекор гардад, маблағ танҳо ба ҳамон суратҳисоби бонкӣ ё корте баргардонида мешавад, ки муштарӣ аз он пардохт кардааст.',
    refundItems: [
      'Интиқол ба суратҳисоб ё рақами шахсони дигар ва ҳамёнҳои электронӣ манъ аст.',
      'Ба ивази пардохти ғайринақдӣ дар нуқтаи қабул пули нақд дода намешавад.',
      'Муҳлати воридшавӣ аз бонк вобаста буда, одатан аз 1 то 5 рӯзи кории бонкиро ташкил медиҳад.',
    ],
    sections: [
      {
        title: 'Муқаррароти умумӣ ва мақоми хизматрасонӣ',
        paragraphs: [
          '1.1. Платформаи M.Savdo ҷустуҷӯи мол, логистикаи байналмилалӣ, санҷиши сифат ва расонидани молро ба Ҷумҳурии Тоҷикистон таъмин мекунад.',
          '1.2. Сабти дархост дар сомона ва гузаштан ба муколамаи WhatsApp бо мушаххасоти фармоиш маънои розигии Фармоишгарро ба ин Қоидаҳо (офертаи оммавӣ) дорад.',
        ],
      },
      {
        title: 'Нархгузории шаффоф бо сомонӣ (TJS)',
        paragraphs: [
          '2.1. Ҳамаи нархҳои сомона бо сомонии Тоҷикистон (TJS) нишон дода шуда, барои сабти фармоиш ниҳоӣ мебошанд.',
          '2.2. Ба нарх арзиши мол, суғуртаи ирсол, барасмиятдарории гумрукӣ ва логистика то нуқтаи қабул дар Тоҷикистон дохиланд.',
        ],
      },
      {
        title: 'Муҳлати коркард ва расонидан',
        paragraphs: [
          '3.1. Дар давоми 24 соат пас аз тасдиқи мушаххасоти фармоиш дар WhatsApp, фармоиш барои истеҳсол ё фиристодан ба истеҳсолкунанда равона мешавад.',
          '3.2. Муҳлати тахминии расонидан аз 12 то 35 рӯзи тақвимӣ аст. Дар ҳолатҳои кам бинобар сабабҳои ба M.Savdo вобаста набуда таъхир имкон дорад.',
          '3.3. Интиқоли мол аз Чин то нуқтаи қабули M.Savdo аз ҷониби ширкатҳои каргои ҳамкор анҷом дода шуда, онҳо барои ин қитъаи роҳ масъуланд.',
        ],
      },
      {
        title: 'Назорати сифат',
        paragraphs: [
          '4.1. Дар терминали байналмилалӣ рамзи мол (SKU), мувофиқати ранг ва андозаи интихобшуда, бутунии бастабандӣ ва набудани нуқсонҳои намоён санҷида мешаванд.',
          '4.2. Ҳангоми ошкор шудани нуқсон мол аз истеҳсолкунанда иваз карда мешавад ё маблағ тибқи банди 6 баргардонида мешавад.',
        ],
      },
      {
        title: 'Сабти фармоиш тавассути WhatsApp',
        paragraphs: [
          '5.1. Дар фармоиш рамзи SKU, ранг, андоза ва маблағи ниҳоӣ бо сомонӣ (TJS) нишон дода мешаванд.',
          '5.2. Пеш аз фиристодани фармоиш ба менеҷери шахсӣ муштарӣ розигии худро ба Қоидаҳо тасдиқ мекунад.',
        ],
      },
      {
        title: 'Молҳои мавҷуд дар Душанбе',
        paragraphs: [
          '7.1. Молҳои бо нишони «Дар анбор» аллакай дар Душанбе ҳастанд. Одатан онҳо дар давоми 1 рӯз пас аз тасдиқи фармоиш дар WhatsApp ба муштарӣ супорида мешаванд.',
          '7.2. Вақт ва тарзи супоридан (расонидан ё гирифтани мустақилона) бо менеҷер дар WhatsApp мувофиқа карда мешавад.',
        ],
      },
      {
        title: 'Тасдиқ, пардохт ва бекор кардани фармоиш',
        paragraphs: [
          '8.1. Фиристодани сабад ба WhatsApp дархост аст. Фармоиш пас аз он қабулшуда ҳисобида мешавад, ки менеҷер мавҷудият, нарх ва муҳлатро тасдиқ кунад.',
          '8.2. Нарх ҳангоми тасдиқи фармоиш аз ҷониби менеҷер муқаррар шуда, баъд аз он тағйир намеёбад.',
          '8.3. То ба истеҳсолкунанда супоридани фармоиш онро бе нигоҳ доштани маблағ бекор кардан мумкин аст; ба менеҷер дар WhatsApp хабар диҳед. Маблағ тибқи банди 6 баргардонида мешавад.',
          '8.4. Пас аз ба истеҳсолкунанда супоридани фармоиш бекор кардан ғайриимкон аст, ба истиснои ҳолатҳои нуқс ё номувофиқатӣ ба фармоиш.',
        ],
      },
      {
        title: 'Гирифтан ва санҷидани мол',
        paragraphs: [
          '9.1. Ҳангоми гирифтан бастабандӣ, пурра будан, ранг ва андозаро санҷед. Тавсия медиҳем, ки кушодани бастаро ба видео сабт кунед.',
          '9.2. Дар бораи нуқс ё номувофиқатӣ дар давоми 3 рӯз пас аз гирифтан бо замимаи акс ё видео ба менеҷер дар WhatsApp хабар диҳед.',
          '9.3. Ранги мол дар акс бинобар танзимоти экран метавонад каме фарқ кунад; ин номувофиқатӣ ҳисобида намешавад.',
        ],
      },
      {
        title: 'Маълумоти шахсӣ',
        paragraphs: [
          '10.1. Ном, телефон ва суроға танҳо барои сабт ва расонидани фармоиш лозиманд ва ба шахсони сеюм, ба истиснои хадамоти расонидан, дода намешаванд.',
          '10.2. Барои он ки маълумотро аз нав ворид накунед, сомона онро танҳо дар браузери шумо дар ҳамин дастгоҳ нигоҳ медорад. Бо тоза кардани маълумоти сомона дар браузер онро нест кардан мумкин аст.',
        ],
      },
      {
        title: 'Аксҳо ва тавсифи молҳо',
        paragraphs: [
          '11.1. Аксҳо ва хусусиятҳои молҳоро истеҳсолкунандагон ва таъминкунандагон пешниҳод кардаанд. Агар тавсиф аз мушаххасоти тасдиқкардаи менеҷер фарқ кунад, мушаххасот эътибор дорад.',
          '11.2. Аксҳои заминавии растаниҳо дар сомона аз Unsplash гирифта шуда, тибқи иҷозатномаи Unsplash истифода мешаванд.',
        ],
      },
      {
        title: 'Тамос бо хизматрасонӣ',
        paragraphs: [
          '12.1. Ҳамаи саволҳо оид ба фармоиш, пардохт, расонидан ва баргардонидан тавассути WhatsApp-и M.Savdo, ки дар сомона нишон дода шудааст, ҳал карда мешаванд.',
          '12.2. M.Savdo метавонад ин Қоидаҳоро нав кунад. Барои фармоиш таҳрире амал мекунад, ки ҳангоми тасдиқи он дар сомона нашр шудааст.',
        ],
      },
    ],
    confirmation: 'Қоидаҳо барои ҳамаи истифодабарандагони M.Savdo ҳатмӣ мебошанд',
    button: 'Фаҳмо, ба молҳо гузаштан',
  },
  en: {
    label: 'Official service rules',
    title: 'M.SAVDO PURCHASE AND SERVICE TERMS',
    edition: 'Version 1.2 · December 2026 edition · For customers in the Republic of Tajikistan',
    important: 'Important service term',
    refundTitle: 'SECTION 6. REFUNDS',
    refundIntro: 'If an item cannot be supplied because it is unavailable from the manufacturer, has a detected defect, or the order is cancelled, the refund is issued only to the same bank account or card used by the customer for the original payment.',
    refundItems: [
      'Refunds to third-party details, other phone numbers, or electronic wallets are prohibited.',
      'Cash refunds for non-cash payments are not issued at collection points.',
      'Posting time depends on the issuing bank and is usually 1–5 banking business days.',
    ],
    sections: [
      {
        title: 'General terms and service status',
        paragraphs: [
          '1.1. M.Savdo provides product sourcing, international logistics, quality inspection, and delivery to the Republic of Tajikistan.',
          '1.2. Submitting a request on the website and proceeding to WhatsApp with the order specification means the customer accepts these Terms (public offer).',
        ],
      },
      {
        title: 'Transparent pricing in somoni (TJS)',
        paragraphs: [
          '2.1. All prices on the website are shown in Tajikistani somoni (TJS) and are final for placing an order.',
          '2.2. The price includes the item, shipment insurance, customs clearance, and logistics to a collection point in Tajikistan.',
        ],
      },
      {
        title: 'Processing and delivery times',
        paragraphs: [
          '3.1. Within 24 hours after the specification is confirmed on WhatsApp, the order is sent to the manufacturer for production or dispatch.',
          '3.2. The estimated delivery time is 12–35 calendar days. In rare cases, delays may occur for reasons beyond M.Savdo’s control.',
          '3.3. Cargo companies working with the service transport items from China to the M.Savdo receiving point and are responsible for that part of delivery.',
        ],
      },
      {
        title: 'Quality inspection',
        paragraphs: [
          '4.1. At the international terminal, the SKU, selected color and size, package integrity, and visible defects are checked.',
          '4.2. If an issue is found during inspection, the item is replaced by the manufacturer or the customer is refunded under Section 6.',
        ],
      },
      {
        title: 'Placing an order through WhatsApp',
        paragraphs: [
          '5.1. An order includes the SKU, color, size, and final amount in somoni (TJS).',
          '5.2. Before sending the order to a personal manager, the customer confirms acceptance of these Terms.',
        ],
      },
      {
        title: 'Items in stock in Dushanbe',
        paragraphs: [
          '7.1. Items marked “In stock” are already in Dushanbe. They are usually handed over within 1 day after the order is confirmed on WhatsApp.',
          '7.2. The time and method of handover (delivery or pickup) are agreed with the manager on WhatsApp.',
        ],
      },
      {
        title: 'Confirmation, payment, and cancellation',
        paragraphs: [
          '8.1. Sending the cart to WhatsApp is a request. The order is accepted once the manager confirms availability, price, and timing.',
          '8.2. The price is fixed when the manager confirms the order and does not change after that.',
          '8.3. Until the order is passed to the manufacturer, it can be cancelled free of charge by telling the manager on WhatsApp. Payments are refunded under Section 6.',
          '8.4. Once the order is passed to the manufacturer, it cannot be cancelled, except for defects or a mismatch with the order.',
        ],
      },
      {
        title: 'Receiving and checking your order',
        paragraphs: [
          '9.1. When you receive the order, check the packaging, contents, color, and size. We recommend filming the unpacking.',
          '9.2. Report a defect or mismatch to the manager on WhatsApp within 3 days of receipt, with photos or video.',
          '9.3. The shade of an item may look slightly different on screen; this is not a mismatch.',
        ],
      },
      {
        title: 'Personal data',
        paragraphs: [
          '10.1. Your name, phone, and address are used only to place and deliver the order and are not shared with third parties other than delivery services.',
          '10.2. So you do not have to type them again, the site stores them only in your browser on this device. Clearing the site data in your browser removes them.',
        ],
      },
      {
        title: 'Product photos and descriptions',
        paragraphs: [
          '11.1. Product photos and specifications come from manufacturers and suppliers. If a description differs from the specification confirmed by the manager, the confirmed specification applies.',
          '11.2. Background plant photos on the site come from Unsplash and are used under the Unsplash License.',
        ],
      },
      {
        title: 'Contacting the service',
        paragraphs: [
          '12.1. All questions about orders, payment, delivery, and refunds are handled through the M.Savdo WhatsApp number shown on the site.',
          '12.2. M.Savdo may update these Terms. An order is governed by the edition published on the site when the order is confirmed.',
        ],
      },
    ],
    confirmation: 'These rules apply to all M.Savdo service users',
    button: 'Got it, show products',
  },
} as const;

export const RulesView: React.FC<RulesViewProps> = ({ onBack, onOpenCart }) => {
  const { t, language } = useI18n();
  const [siteRules, setSiteRules] = React.useState<{ title: string; version: string; updatedAt: string; changeNote: string; body: string } | null>(null);
  React.useEffect(() => {
    apiFetch('/api/site-content').then((response) => response.ok ? response.json() : Promise.reject(new Error('Rules unavailable')))
      .then((data) => setSiteRules(data.rules || null)).catch(() => undefined);
  }, []);
  const copy = rulesCopy[language];

  const sectionNumber = (index: number) => (index < 5 ? index + 1 : index + 2);
  const refundBlock = (
    <section key="refund" id="rules-6" className="scroll-mt-24 rounded-2xl border-2 border-[#e2ac1c] bg-amber-50/90 p-4 text-slate-900 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0 rounded-xl bg-black p-2 text-[#f4c542]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-black px-2.5 py-0.5 text-[10px] font-bold text-[#f4c542]">
            {copy.important}
          </span>
          <h2 className="font-heading text-base font-extrabold text-slate-900 sm:text-lg">{copy.refundTitle}</h2>
          <p className="text-sm font-semibold leading-relaxed">{copy.refundIntro}</p>
          <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
            {copy.refundItems.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );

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
            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#f4c542] px-3.5 text-xs font-bold text-black shadow-sm transition hover:bg-[#ffd75e]"
              >
                <ShoppingBasket className="h-4 w-4" />
                <span>{t('goToCart')}</span>
              </button>
            )}
          </div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#f4c542]">
            <ShieldCheck className="h-4 w-4" />
            <span>{copy.label}</span>
          </div>
          <h1 className="font-heading text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">{copy.title}</h1>
          <p className="mt-1.5 text-xs text-white/60">{copy.edition}</p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-8 sm:py-10">
          {siteRules?.body && (
            <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-700">
              <h2 className="mb-1 font-bold text-slate-900">{siteRules.title}</h2>
              <p className="whitespace-pre-wrap">{siteRules.body}</p>
              <p className="mt-2 text-xs text-slate-500">
                {siteRules.version && `v${siteRules.version}`}{siteRules.updatedAt && ` · ${siteRules.updatedAt}`}{siteRules.changeNote && ` · ${siteRules.changeNote}`}
              </p>
            </section>
          )}

          <div className="space-y-6 text-sm leading-relaxed text-slate-700">
            {copy.sections.flatMap((section, index) => {
              const number = sectionNumber(index);
              const block = (
                <section key={section.title} id={`rules-${number}`} className="scroll-mt-24 space-y-2">
                  <h3 className="flex items-baseline gap-2.5 text-base font-bold text-slate-900">
                    <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-[#f4c542] px-1.5 text-xs font-black text-black">{number}</span>
                    <span>{section.title}</span>
                  </h3>
                  {section.paragraphs.map((paragraph) => <p key={paragraph} className="pl-[2.375rem]">{paragraph}</p>)}
                </section>
              );
              return index === 4 ? [block, refundBlock] : [block];
            })}
          </div>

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
