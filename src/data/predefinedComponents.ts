import { ComponentDef, GuideRecipe } from '../types';

export const DEFAULT_COMPONENTS: ComponentDef[] = [];

export const RECIPES: GuideRecipe[] = [
  {
    id: 'start_stop_latch',
    title: 'Adım Adım Basit Start-Stop Devresi (Mühürlemeli)',
    description: 'Bu eğitimde, elektrik mühendisliğinin temel taşı olan mühürlemeli Start-Stop devresini kuracaksınız. ' +
                 'Start butonuna basılıp el çekilse dahi kontaktörün sürekli çekili kalması sağlanır (ototutma / mühürleme).',
    steps: [
      {
        id: 1,
        fromComponentCode: 'F2',
        fromPinName: '2 (Çıkış)',
        toComponentCode: 'SB1',
        toPinName: '1_NC_Giris',
        instruction: 'Kumanda Sigortasının (F2 Devre Kesici) çıkış vidasından, Acil Stop Butonunun (SB1) giriş vidasına (1 NC) kablo çekin.',
        hint: 'Sigortanın altındaki terminalden durdurma butonunun solundaki terminale bağlantı yapmalısınız. Bu sayede acil durumda güç hemen kesilebilir.'
      },
      {
        id: 2,
        fromComponentCode: 'SB1',
        fromPinName: '2_NC_Cikis',
        toComponentCode: 'SB2',
        toPinName: '3_NO_Giris',
        instruction: 'Stop Butonunun (SB1) çıkış vidasından (2 NC), Yeşil Start Butonunun (SB2) giriş vidasına (3 NO) kablo çekin.',
        hint: 'Seri bağlantı yapıyoruz. Stop butonu her zaman kapalı (NC) kontaktır, enerjiyi sonraki basamağa geçirir.'
      },
      {
        id: 3,
        fromComponentCode: 'SB1',
        fromPinName: '2_NC_Cikis',
        toComponentCode: 'KM1',
        toPinName: '13/NO',
        instruction: 'Stop Butonunun çıkışından (SB1.2) aynı zamanda Kontaktörün açık gücü olan Yardımcı Kontak girişine (KM1.13) mühürleme için kablo çekin.',
        hint: 'Mühürleme bağlantısının ilk bacağı. Start butonuna paralel bir hat çekiyoruz.'
      },
      {
        id: 4,
        fromComponentCode: 'SB2',
        fromPinName: '4_NO_Cikis',
        toComponentCode: 'KM1',
        toPinName: 'A1_Bobin',
        instruction: 'Start Butonunun (SB2) çıkışından (4 NO), Kontaktör Bobin giriş vidasına (KM1.A1) kablo çekin.',
        hint: 'Bu hat kontaktörü enerjilendirecek olan aktif kumanda hattıdır. Start butonuna basıldığında bobin enerjilenir.'
      },
      {
        id: 5,
        fromComponentCode: 'SB2',
        fromPinName: '4_NO_Cikis',
        toComponentCode: 'KM1',
        toPinName: '14/NO',
        instruction: 'Start Butonunun çıkış vidasından (SB2.4), Kontaktörün Yardımcı Kontak çıkışına (KM1.14) mühürleme kablosunu çekin.',
        hint: 'Mühürlemenin ikinci bacağıdır. Böylece Start butonu paralelindeki KM1 (13-14) kontağı kapanınca, akım Start butonuna basılı olmasa da buradan akacaktır!'
      },
      {
        id: 6,
        fromComponentCode: 'KM1',
        fromPinName: 'A2_Bobin',
        toComponentCode: 'X1',
        toPinName: 'Notr_Ust',
        instruction: 'Son olarak, Kontaktör Bobinin diğer ucu olan Nötr girişinden (KM1.A2), klemens grubundaki Nötr klemensine (X1.Nötr) kabloyu bağlayıp devreyi tamamlayın.',
        hint: 'Kumanda devresinin akım döngüsünü tamamlaması için bobinin A2 ucuna nötr beslemesi vermelisiniz.'
      }
    ]
  },
  {
    id: 'relay_self_holding',
    title: 'Kumanda Rölesi ile Küçük Motor / Sinyal Kontrolü',
    description: 'Küçük güçteki rölelerin bobinlerini sürerek, kendi üzerindeki kontaklardan kendisini mühürlemeyi ve çıkış vermesini öğreneceksiniz.',
    steps: [
      {
        id: 1,
        fromComponentCode: 'F2',
        fromPinName: '2 (Çıkış)',
        toComponentCode: 'SB1',
        toPinName: '1_NC_Giris',
        instruction: 'Kumanda sigortasından (F2.2) Stop butonu girişine (SB1.1) bağlantı kurarak kumanda enerjisini butona getirin.',
        hint: 'Güvenlik için her zaman sigortadan başlarız.'
      },
      {
        id: 2,
        fromComponentCode: 'SB1',
        fromPinName: '2_NC_Cikis',
        toComponentCode: 'SB2',
        toPinName: '3_NO_Giris',
        instruction: 'Stop butonu çıkışından (SB1.2) Start butonuna (SB2.3) bir köprü kablosu atın.',
        hint: 'Enerjiyi seride bir sonraki butona devrediyoruz.'
      },
      {
        id: 3,
        fromComponentCode: 'SB1',
        fromPinName: '2_NC_Cikis',
        toComponentCode: 'KA1',
        toPinName: '9_COM',
        instruction: 'Stop Butonunun çıkışından (SB1.2) Yardımcı Rölenin ortak ucuna (KA1.9 COM) kablo bağlayın.',
        hint: 'Rölenin mühürleme yapabilmesi için boşta duran açık ortağına elektrik besliyoruz.'
      },
      {
        id: 4,
        fromComponentCode: 'SB2',
        fromPinName: '4_NO_Cikis',
        toComponentCode: 'KA1',
        toPinName: 'Bobin_A1',
        instruction: 'Start butonu çıkışından (SB2.4), Röle Bobin ucuna (KA1.Bobin_A1 / 13) hattı bağlayın.',
        hint: 'Start butonu tıklandığında rölenin mıknatıslanması tetiklenecektir.'
      },
      {
        id: 5,
        fromComponentCode: 'KA1',
        fromPinName: '5_NO',
        toComponentCode: 'KA1',
        toPinName: 'Bobin_A1',
        instruction: 'Röle açık kontak çıkışından (KA1.5 NO), kendi bobin ucuna (KA1.A1) köprü atın.',
        hint: 'Böylece röle çektiği an kendisini kitleyecektir. Süper!'
      },
      {
        id: 6,
        fromComponentCode: 'KA1',
        fromPinName: 'Bobin_A2',
        toComponentCode: 'X1',
        toPinName: 'Notr_Ust',
        instruction: 'Röle Bobinin nötr ayağını (KA1.Bobin_A2 / 14), Klemens Grubu nötrüne (X1.Nötr) bağlayarak devreyi çalışır hale getirin.',
        hint: 'Sigortayı kapatıp butonları deneyerek rölenin durumunu izleyebilirsiniz.'
      }
    ]
  }
];
