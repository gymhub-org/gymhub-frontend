import { tr as dateFns } from "date-fns/locale/tr";
import { defineLocale } from "../defineLocale";
import { EMAIL, type LegalDocument, type LegalKind } from "../legalTypes";
import type { MessageKey } from "./es";

/**
 * Turkish bundle. The texts were machine-translated; a key that is missing
 * here falls back to Spanish.
 */
const messages: Partial<Record<MessageKey, string>> = {
  "common.search": "Ara…",
  "common.noResults": "Sonuç yok",
  "common.retry": "Tekrar dene",
  "common.musclesLoadError": "Kaslar yüklenemedi",
  "consent.welcome.title": "Başlamadan önce",
  "consent.welcome.intro":
    "Hepsi isteğe bağlıdır ve Ayarlar'dan değiştirebilirsin.",
  "consent.welcome.continue": "Devam et",
  "consent.videos.name": "YouTube videoları",
  "consent.videos.body":
    "Egzersiz videoları açtığında yüklenir ve YouTube IP adresini alır. Bu izin olmadan yalnızca oynat'a bastığında yüklenir.",
  "consent.videos.allow": "Videolara izin ver",
  "consent.videos.withdraw": "Video iznini geri al",
  "consent.section": "Gizlilik ve izinler",
  "consent.accept": "İzin ver",
  "consent.decline": "Şimdi değil",
  "consent.withdraw": "Geri çek",
  "consent.review": "İzni incele",
  "consent.allowedOn": "{date} tarihinde izin verildi",
  "consent.notAllowed": "İzin verilmedi",
  "consent.loadError": "İzinlerin yüklenemedi",
  "consent.saveError": "İzin kaydedilemedi",
  "consent.withdrawError": "İzin geri çekilemedi",
  "consent.privacyLink": "Gizlilik Politikası",
  "consent.age": "18 yaşında veya daha büyüğüm",
  "consent.health_sync.name": "Google Health eşitlemesi",
  "consent.health_sync.title": "Google Health eşitlemesine izin ver",
  "consent.health_sync.imports":
    "GymHub, Google Health'ten egzersiz seanslarını, günlük aktiviteni (adım, kat, mesafe, kalori ve aktif dakikalar), nabzını, uykunu ve bir aktiviteyi açtığında GPS rotasını içe aktarır.",
  "consent.health_sync.use":
    "Sağlık verilerini ve analizlerini göstermek ve antrenmanlarını tamamlamak için kullanılır.",
  "consent.health_sync.undo":
    "Bu izni Ayarlar'dan geri çekebilir veya Google Health bağlantısını kesebilirsin. Daha önce içe aktarılanlar, sen silene veya silmemizi isteyene kadar saklanır.",
  "consent.health_sync.withdraw":
    "Eşitleme durdurulsun mu? İçe aktarılanlar saklanır.",
  "consent.health_sync.paused":
    "Sağlık eşitlemesi sen izin verene kadar duraklatıldı.",
  "consent.ai_chat.name": "Yapay zekâ asistanı",
  "consent.ai_chat.title": "Asistanı kullanmadan önce",
  "consent.ai_chat.sent":
    "Asistan Google Gemini ile çalışır. Her mesaj; önceki mesajların, adın ve antrenman verilerinle birlikte Google'a gönderilir.",
  "consent.ai_chat.advice":
    "Yanıtları yanlış olabilir ve tıbbi tavsiye değildir.",
  "consent.ai_chat.undo":
    "Bu izni Ayarlar'dan geri çekebilirsin. GymHub'ın geri kalanı onsuz da çalışır.",
  "consent.ai_chat.withdraw": "Asistan izni geri çekilsin mi?",
  "consent.ai_health_data.name": "Asistanda sağlık verileri",
  "consent.ai_health_data.title":
    "Asistanın sağlık verilerini kullanmasına izin ver",
  "consent.ai_health_data.optional":
    "İsteğe bağlı: asistan sağlık verilerimi kullansın",
  "consent.ai_health_data.body":
    "Google Gemini ayrıca kilonu, vücut yağını, uykunu, nabzını, kalorini ve Google Health verilerini alır; asistan senin hakkında anı kaydedip kullanabilir. Bu izin olmadan yalnızca antrenman verilerinle çalışır.",
  "consent.ai_health_data.withdraw":
    "Sağlık verilerinin asistanla paylaşımı durdurulsun mu?",
  "common.cancel": "İptal",
  "common.save": "Kaydet",

  "nav.openMenu": "Menüyü aç",
  "nav.analytics": "Analiz",
  "nav.calendar": "Takvim",
  "nav.history": "Geçmiş",
  "nav.exercises": "Egzersizler",
  "nav.health": "Sağlık",

  "data.title": "Verilerin",
  "data.export.text": "Hakkında sakladığımız her şey, bir JSON dosyasında.",
  "data.export.action": "Verilerimi indir",
  "data.export.error": "Verilerin indirilemedi",
  "data.calendar.text":
    "Google Takvim ile eşitlemeyi durdur. Etkinlikler takviminde kalır.",
  "data.calendar.action": "Google Takvim bağlantısını kes",
  "data.calendar.confirm": "Google Takvim bağlantısı kesilsin mi?",
  "data.calendar.done": "Google Takvim bağlantısı kesildi",
  "data.calendar.error": "Google Takvim bağlantısı kesilemedi",
  "data.health.text":
    "Google Health bağlantısını kes ve içe aktarılanları sil. Antrenmanlar ve kilo kayıtları saklanır.",
  "data.health.action": "Google Health verilerini sil",
  "data.health.confirm": "İçe aktarılan veriler silinsin mi? Geri alınamaz.",
  "data.health.done": "Google Health verileri silindi",
  "data.health.error": "Sağlık verileri silinemedi",
  "data.stillListed":
    "Google erişimi hâlâ listeleyebilir. Google hesabı izinlerinden kaldırabilirsin.",
  "data.sessions.text": "Bu cihaz dahil tüm cihazlarda oturumu kapat.",
  "data.sessions.action": "Tüm oturumları kapat",
  "data.sessions.confirm": "Tüm cihazlarda oturum kapatılsın mı?",
  "data.sessions.error": "Oturumlar kapatılamadı",
  "data.delete.text": "Hesabını ve verilerini sil.",
  "data.delete.action": "Hesabı sil",
  "data.delete.title": "Hesabını sil",
  "data.delete.goes":
    "Hesabın, antrenmanların, kilo kayıtların, sağlık verilerin, konuşmaların, anıların ve izinlerin silinir, Google bağlantısı kesilir. Geri alınamaz.",
  "data.delete.stays":
    "Google Takvim'indeki etkinlikler silinmesini istemedikçe kalır, ortak egzersiz kataloğu değişmez ve yedekler verileri yenilenene kadar tutar.",
  "data.delete.exportFirst": "Önce verilerimi indir",
  "data.delete.events": "GymHub'ın takvimimde oluşturduğu etkinlikleri de sil",
  "data.delete.word": "SİL",
  "data.delete.type": "Onaylamak için {word} yaz",
  "data.delete.confirm": "Hesabımı sil",
  "data.delete.error": "Hesap silinemedi",
  "data.delete.left":
    "Hesabın silindi ancak {count} etkinlik takviminde kaldı. Elle sil.",
  "data.delete.leave": "Çık",
  "data.calendarHealth.label": "Sağlık ölçümlerimi Takvim etkinliklerine yaz",
  "data.calendarHealth.remove": "Eski etkinliklerden kaldır",
  "data.calendarHealth.found": "{count} etkinlikte ölçüm var. Kaldırılsın mı?",
  "data.calendarHealth.none": "Hiçbir etkinlikte sağlık ölçümü yok",
  "data.calendarHealth.cleaned": "Ölçümler etkinliklerinden kaldırıldı",
  "data.calendarHealth.failed": "{count} etkinlik temizlenemedi. Tekrar dene.",
  "data.calendarHealth.error": "İşlem tamamlanamadı",
  "settings.title": "Ayarlar",
  "settings.subtitle": "Hesap ve entegrasyon ayarları",
  "settings.admin": "Yönetici",
  "settings.logout": "Çıkış yap",
  "settings.height.placeholder": "Boy",
  "settings.height.invalid": "Geçersiz boy (50–300 cm)",
  "settings.height.saved": "Boy güncellendi",
  "settings.height.error": "Boy kaydedilemedi",
  "settings.calendar.description":
    "İsteğe bağlı: antrenmanlarını takviminle senkronize et",
  "settings.calendar.withoutIt": "Bağlamadan da antrenman kaydedebilirsin.",
  "settings.calendar.active": "Takvim etkin",
  "settings.calendar.select": "Takvim seç",
  "settings.calendar.created": "Takvim oluşturuldu ve yapılandırıldı",
  "settings.calendar.configured": "Takvim başarıyla yapılandırıldı",
  "settings.calendar.configureError": "Takvim yapılandırılırken hata oluştu",
  "settings.calendar.syncHistory": "Geçmişi senkronize et",
  "settings.calendar.syncDone": "Senkronizasyon tamamlandı",
  "settings.calendar.syncError": "Senkronizasyon hatası.",
  "settings.calendar.connect": "Google Takvim’i bağla",
  "settings.calendar.accessMissing":
    "Takvim izinleri eksik. Tekrar bağlanın ve hepsini kabul edin.",
  "settings.calendar.wrongAccount":
    "Bu, oturum açtığınız Google hesabı değil. Aynı hesapla bağlanın.",
  "settings.calendar.connectError": "Google Takvim bağlanamadı",

  "language.label": "Dil",
  "language.choose": "Dil seç",
  "language.saved": "Dil güncellendi",
  "language.error": "Dil kaydedilemedi",

  "pending.tab": "Bekleyenler",
  "pending.loading": "Bekleyenler yükleniyor…",
  "pending.empty": "Eşlenmeyi bekleyen egzersiz yok.",
  "pending.errorTitle": "Bekleyenler yüklenemedi",
  "pending.summary": "{muscle} · {sets} set · {users} kullanıcı",
  "calendar.noGroup": "Grupsuz",
  "calendar.timeUpdated": "Saat güncellendi",
  "calendar.timeUpdateError": "Saat kaydedilemedi",
  "calendar.timeInvalidRange": "Bitiş saati başlangıç saatinden sonra olmalı",
  "health.page.synced": "Veriler başarıyla senkronize edildi",
  "analytics.frequency.other": "Diğer",
  "pending.noMuscle": "Grupsuz",
  "pending.approve": "Onayla",
  "pending.approved": '"{name}" onaylandı',
  "pending.approveError": "Egzersiz onaylanamadı",
  "pending.merge": "Birleştir",
  "pending.mergeInto": "{name} egzersizini şuna birleştir:",
  "pending.mergePick": "Egzersiz seç…",
  "pending.mergeConfirm": "Birleştirmeyi onayla",
  "pending.merged": '"{name}" egzersizi "{target}" ile birleştirildi',
  "pending.mergeError": "Egzersiz birleştirilemedi",
  "pending.targetsLoading": "Egzersizler yükleniyor…",
  "pending.targetsError": "Egzersizler yüklenemedi",
  "pending.targetsEmpty": "Bu grupta birleştirilebilecek egzersiz yok.",

  "figure.primary": "Ana",
  "figure.secondary": "İkincil",
  "figure.front": "Ön",
  "figure.back": "Arka",
  "figure.view": "Figür görünümü",
  "figure.none": "Kas yok",

  "exercise.detail.instructions": "Talimatlar",
  "exercise.detail.noInstructions": "Bu egzersiz için henüz talimat yok.",
  "exercise.detail.loadError": "Egzersiz ayrıntıları yüklenemedi",

  "exercise.info.level": "Seviye",
  "exercise.info.equipment": "Ekipman",
  "exercise.info.mechanic": "Mekanik",
  "exercise.info.force": "Kuvvet",
  "exercise.info.category": "Kategori",

  "exercise.value.level.beginner": "Başlangıç",
  "exercise.value.level.intermediate": "Orta",
  "exercise.value.level.expert": "İleri",
  "exercise.value.equipment.barbell": "Halter",
  "exercise.value.equipment.dumbbell": "Dambıl",
  "exercise.value.equipment.cable": "Kablo",
  "exercise.value.equipment.machine": "Makine",
  "exercise.value.equipment.kettlebells": "Kettlebell",
  "exercise.value.equipment.body_only": "Vücut ağırlığı",
  "exercise.value.equipment.bands": "Direnç bandı",
  "exercise.value.equipment.e_z_curl_bar": "EZ bar",
  "exercise.value.equipment.exercise_ball": "Pilates topu",
  "exercise.value.equipment.foam_roll": "Foam roller",
  "exercise.value.equipment.medicine_ball": "Sağlık topu",
  "exercise.value.equipment.other": "Diğer",
  "exercise.value.mechanic.compound": "Bileşik",
  "exercise.value.mechanic.isolation": "İzolasyon",
  "exercise.value.force.push": "İtme",
  "exercise.value.force.pull": "Çekme",
  "exercise.value.force.static": "Statik",
  "exercise.value.category.strength": "Kuvvet",
  "exercise.value.category.powerlifting": "Powerlifting",
  "exercise.value.category.olympic_weightlifting": "Olimpik halter",
  "exercise.value.category.strongman": "Strongman",
  "exercise.value.category.cardio": "Kardiyo",
  "exercise.value.category.stretching": "Esneme",
  "exercise.value.category.plyometrics": "Pliyometri",

  "exercise.tracking.weight_reps": "Ağırlık × tekrar",
  "exercise.tracking.reps": "Tekrar",
  "exercise.tracking.duration": "Süre",
  "exercise.tracking.weight_duration": "Ağırlık × süre",
  "exercise.tracking.cardio": "Kardiyo",

  "muscle.chest": "göğüs",
  "muscle.shoulders": "omuz",
  "muscle.triceps": "triseps",
  "muscle.biceps": "biseps",
  "muscle.back": "sırt",
  "muscle.abs": "karın",
  "muscle.glutes": "kalça",
  "muscle.hamstrings": "arka bacak",
  "muscle.quadriceps": "ön bacak",
  "muscle.calves": "baldır",
  "muscle.cardio": "kardiyo",

  // Shared
  "common.loading": "Yükleniyor…",
  "onboarding.step": "{n}. adıma git",
  "chat.card.plan.add": "Planıma ekle",
  "chat.card.plan.adding": "Ekleniyor…",
  "chat.card.plan.edit": "Değiştir",
  "chat.card.plan.editPrefix": "Planı değiştir: ",
  "chat.card.plan.discard": "Vazgeç",
  "chat.card.plan.open": "Haftayı takvimde gör",
  "chat.card.plan.added": "Plan eklendi",
  "chat.card.plan.addedOn": "{date} tarihinde eklendi",
  "chat.card.plan.synced": "Google Takvim ile eşitlendi",
  "chat.card.plan.count": "{n} egzersiz",
  "chat.card.plan.countOne": "1 egzersiz",
  "chat.card.plan.replaced": "Daha yeni bir planla değiştirildi",
  "chat.card.plan.past": "Bu tarihler geçti",
  "chat.card.plan.error": "Plan eklenemedi",
  "chat.card.plan.calendarFailed":
    "Seanslar kaydedildi ama Google Takvim'e ulaşmadı: {list}",
  "calendar.tick.done": "{name} yapıldı olarak işaretle",
  "calendar.tick.error": "Kaydedilemedi",
  "calendar.notes.label": "Notlar",
  "calendar.notes.add": "Not ekle",
  "calendar.notes.edit": "Notu düzenle",
  "common.close": "Kapat",
  "common.delete": "Sil",
  "common.edit": "Düzenle",
  "common.previous": "Önceki",
  "common.back": "Geri",
  "common.retrying": "Yeniden deneniyor…",
  "errorState.title": "Veriler yüklenemedi",
  "errorState.message":
    "Sunucuya bağlanırken bir sorun oluştu. Bağlantını kontrol edip tekrar dene.",
  "period.week": "Hafta",
  "period.month": "Ay",
  "period.quarter": "Çeyrek",
  "period.halfYear": "Yarım yıl",
  "period.semester": "Dönem",
  "period.year": "Yıl",
  "period.all": "Tümü",
  "wakeup.title": "Sunucu başlatılıyor…",
  "wakeup.message":
    "Sunucu henüz yanıt vermiyor. GymHub bağlanmayı denemeyi sürdürüyor.",

  // Analytics: frequency
  "analytics.frequency.title": "Sıklık analizi",
  "analytics.frequency.subtitle": "Antrenman dağılımı",
  "analytics.frequency.byMuscle": "Kas",
  "analytics.frequency.byExercise": "Egzersiz",
  "analytics.frequency.error": "Egzersiz sıklığı yüklenirken hata oluştu.",
  "analytics.frequency.empty": "Bu dönemde kayıtlı egzersiz yok.",
  "analytics.frequency.byMuscleGroup": "Kas grubuna göre",
  "analytics.frequency.byExerciseTable": "Egzersize göre",
  "analytics.frequency.volumeMetrics": "Hacim metrikleri",
  "analytics.frequency.colExercise": "Egzersiz",
  "analytics.frequency.colSets": "Toplam set",

  // Analytics: weight progress and KPIs
  "analytics.evolution.title": "Gelişim",
  "analytics.evolution.pick": "Bir kas veya egzersiz seç",
  "analytics.evolution.muscle": "Kas",
  "analytics.evolution.exercise": "Egzersiz",
  "analytics.evolution.volume": "Hacim",
  "analytics.evolution.share": "Toplam hacimdeki pay",
  "analytics.evolution.best": "En iyi",
  "analytics.evolution.record": "Dönemin rekoru",
  "analytics.evolution.average": "Ortalama",
  "analytics.evolution.change": "İlkten sona",
  "analytics.evolution.sessionsCount": "{count} antrenman",
  "analytics.health.title": "Antrenman ve sağlık",
  "analytics.health.weight": "Kilo",
  "analytics.health.bodyFat": "Yağ",
  "analytics.health.sleep": "Uyku",
  "analytics.health.restingHr": "Dinlenik nabız",
  "analytics.health.steps": "Adım",
  "analytics.health.average": "Haftalık ortalama",
  "analytics.health.correlation": "Hacimle korelasyon",
  "analytics.health.empty": "Seçilen dönemde bu metrik için veri yok.",
  "analytics.health.error": "Sağlık verileri yüklenemedi.",
  "analytics.weight.title": "Yük performansı",
  "analytics.weight.subtitle": "Egzersize göre zaman içindeki ilerleme",
  "analytics.weight.noExercises": "Bu dönemde antrenman yapılan egzersiz yok.",
  "analytics.weight.select": "Egzersiz seç",
  "analytics.weight.pick": "İlerlemesini görmek için bir egzersiz seç.",
  "analytics.weight.error": "Veriler yüklenirken hata oluştu.",
  "analytics.weight.empty": "Seçilen dönemde bu egzersiz için veri yok.",
  "analytics.kpi.sets": "Set",
  "analytics.kpi.reps": "Tekrar",
  "analytics.kpi.setsPerSession": "Antrenman başına set",
  "analytics.kpi.volumePerSession": "Antrenman başına hacim",
  "analytics.kpi.time": "Çalışma süresi",
  "analytics.noPrevious": "Karşılaştırılacak önceki dönem verisi yok",
  "analytics.noPreviousShort": "Önceki veri yok",
  "analytics.distribution.title": "Egzersize göre dağılım",
  "analytics.distribution.empty": "Bu dönemde egzersiz yok",
  "analytics.kpi.workouts": "Antrenmanlar",
  "analytics.kpi.volume": "Toplam hacim",
  "analytics.kpi.duration": "Ortalama süre",
  "analytics.kpi.records": "Rekorlar",
  "analytics.kpi.prevPeriod": "önceki dönem {count}",
  "analytics.kpi.totalInPeriod": "dönemdeki toplam",
  "analytics.kpi.kgMoved": "kaldırılan toplam kg",
  "analytics.kpi.perSession": "seans başına",
  "analytics.kpi.newMaxes": "bu dönemdeki yeni maksimumlar",

  // Analytics: charts and page
  "analytics.volume.title": "Seans başına hacim",
  "analytics.volume.subtitle": "Antrenman başına toplam yük (kg)",
  "analytics.volume.legacyNote":
    "Kesikli çizgi: önceki tahmin, karşılaştırılamaz",
  "analytics.weekShort": "H{n}",
  "analytics.average": "Ortalama",
  "analytics.volume.empty": "Bu dönemde hacim verisi yok",
  "analytics.weekly.title": "Haftalık sıklık",
  "analytics.weekly.subtitle": "Haftalık antrenman sayısı",
  "analytics.weekly.empty": "Bu dönemde antrenman yok",
  "analytics.weekly.tooltip": "{count} antrenman",
  "analytics.duration.title": "Seans süreleri",
  "analytics.duration.subtitle": "Süre aralığına göre dağılım",
  "analytics.duration.sessions": "Seanslar",
  "analytics.duration.empty": "Bu dönemde süre verisi yok",
  "analytics.duration.tooltipOne": "{count} seans (%{pct})",
  "analytics.duration.tooltipMany": "{count} seans (%{pct})",
  "analytics.balance.title": "Kas dengesi",
  "analytics.balance.subtitle": "Kas grubuna göre haftalık hacim (kg)",
  "analytics.balance.empty": "Bu dönemde veri yok",
  "analytics.page.title": "Performans analizi",
  "analytics.page.subtitle": "Verilere dayalı antrenman zekâsı",
  "analytics.page.sectionError": "Bu bölüm yüklenemedi",
  "analytics.page.loadError":
    "Analizlerin yüklenemedi. Bağlantını kontrol edip tekrar dene.",
  "analytics.page.trends": "Eğilimler",
  "analytics.page.composition": "Dağılım ve düzenlilik",

  // Health
  "health.activity.empty": "Seçilen dönemde aktivite verisi yok.",
  "health.activity.title": "Fiziksel aktivite",

  // Health
  "health.sleep.empty": "Seçilen dönemde uyku verisi yok.",
  "health.sleep.title": "Uyku",

  // Health
  "health.distribution.title": "Aktivite dağılımı",
  "health.distribution.subtitle": "Yoğunluğa göre kayıtlı sürenin yüzdesi",
  "health.distribution.sedentary": "Hareketsiz",
  "health.distribution.light": "Hafif",
  "health.distribution.moderate": "Orta",
  "health.distribution.intense": "Yoğun",

  // Health
  "health.calories.title": "Yakılan kalori ve dinlenme nabzı",
  "health.calories.subtitle":
    "Zamanla düşen dinlenme nabzı daha iyi kardiyovasküler formu gösterir",
  "health.calories.name": "Kalori",
  "health.calories.restingHr": "Dinlenme nabzı",

  // Health
  "health.notConnected.reconnectTitle": "Google Health'i yeniden bağla",
  "health.notConnected.title": "Google Health bağlı değil",
  "health.notConnected.reconnectBody":
    "Önceki bağlantın artık geçerli değil. Sağlık verilerini görmek için Google Health'i yeniden bağla.",
  "health.notConnected.body":
    "Sağlık verilerini görmek için Google Health'i bağla.",
  "health.notConnected.reconnectCta": "Ayarlar'dan yeniden bağla →",
  "health.notConnected.cta": "Ayarlar'a git →",

  // Health
  "health.sync.updating": "Güncelleniyor…",
  "health.sync.noData":
    "Veri yok — tüm geçmişi içe aktarmak için Senkronize et'e bas",

  // Health: sync
  "health.sync.last": "Son uyku: {sleep} · Son aktivite: {activity}",

  // Health
  "health.efficiency.title": "Verimlilik dağılımı",
  "health.efficiency.subtitle": "Uykun ne kadar düzenli?",
  "health.efficiency.nights": "Geceler",

  // Health
  "health.kpi.vsPrev": "önceki döneme göre",
  "health.kpi.steps": "Adım / gün",
  "health.kpi.calories": "Kalori / gün",
  "health.kpi.efficiency": "Uyku verimi",
  "health.kpi.excellent": "Mükemmel",
  "health.kpi.acceptable": "Kabul edilebilir",
  "health.kpi.improvable": "Geliştirilebilir",
  "health.kpi.hours": "Uyku saati",
  "health.kpi.goalReached": "Hedefe ulaşıldı",

  // Health: KPI vars
  "health.kpi.max": "Maks: {value}",
  "health.kpi.missing": "{hours} sa eksik",

  // Health sleep
  "health.sleep.deep": "Derin",
  "health.sleep.rem": "REM",
  "health.sleep.light": "Hafif",
  "health.sleep.wake": "Uyanık",

  // Health sleep
  "health.sleep.lastNight": "Kaydedilen son gece",
  "health.sleep.total": "Toplam",
  "health.sleep.efficiency": "Verimlilik",
  "health.sleep.inBed": "Yatakta",

  // Health sleep
  "health.stages.title": "Geceye göre uyku evresi dağılımı",
  "health.stages.subtitle":
    "REM ve derin uyku en dinlendirici evrelerdir — ne kadar çoksa o kadar iyi",

  // Health sleep
  "health.trend.title": "Uyku süresi ve verimi",
  "health.trend.hours": "Saat",

  // Health sleep
  "health.trend.efficiencyValue": "%{value} verimlilik",

  // Health sleep
  "health.steps.title": "Günlük adımlar",
  "health.steps.name": "Adım",

  // Health sleep
  "health.steps.periodAverage": "Dönem ortalaması",
  "health.steps.perDay": "{value} adım/gün",
  "health.steps.dashedLine": "kesikli çizgi = ortalama",
  "health.steps.tooltip": "{value} adım",

  // Health: weight
  "health.weight.bmi.under": "Zayıf",
  "health.weight.bmi.normal": "Normal",
  "health.weight.bmi.over": "Fazla kilolu",
  "health.weight.bmi.obese": "Obez",
  "health.weight.subtitle": "Manuel kayıt · son {days} gün",
  "health.weight.deltaPeriod": "dönemde {delta} {unit}",

  // Health: weight
  "health.weight.addHeight": "Ayarlar'dan boyunu ekle",
  "health.weight.fat": "% Yağ",
  "health.weight.weight": "Kilo",
  "health.weight.chartSubtitleFat": "Kilo (kg) · % vücut yağı",
  "health.weight.chartSubtitle": "Kilogram cinsinden kilo",

  // Health: weight
  "health.weight.invalid": "Geçersiz kilo",
  "health.weight.fatInvalid": "Geçersiz yağ oranı (1–70)",
  "health.weight.saveError": "Kilo kaydedilemedi",
  "health.weight.saved": "Kilo kaydedildi",
  "health.weight.title": "Vücut ağırlığı",
  "health.weight.add": "Ekle",
  "health.weight.date": "Tarih",
  "health.weight.weightKg": "Kilo (kg)",
  "health.weight.fatOptional": "% Yağ (isteğe bağlı)",
  "health.weight.loadError": "Kilo kayıtları yüklenemedi",
  "health.weight.emptyTitle": "Henüz kayıt yok",
  "health.weight.emptyBody": "Yukarıdaki düğmeyle ilk kilonu ekle.",
  "health.weight.current": "Güncel kilo",
  "health.weight.bodyFat": "Vücut yağı",
  "health.weight.bmi": "VKİ",
  "health.weight.leanMass": "Yağsız kütle",
  "health.weight.trend": "Kilo değişimi",

  // Health connection errors (reason codes)
  "healthError.ACCESS_DENIED":
    "Yetkilendirmeyi iptal ettiğin için Google Health bağlanmadı. İstediğin zaman tekrar deneyebilirsin.",
  "healthError.SCOPES_MISSING":
    "Zorunlu izinler eksik. Bağlanırken sağlık verilerine erişim için tüm kutuları işaretli bırak.",
  "healthError.GOOGLE_HEALTH_ACCOUNT_NOT_LINKED":
    "Bu Google hesabına bağlı bir Google Health profili yok. Cihazını kullandığın hesapla dene.",
  "healthError.GOOGLE_HEALTH_REAUTH_REQUIRED":
    "Yetkilendirmenin süresi doldu veya iptal edildi. Devam etmek için Google Health'i yeniden bağla.",
  "healthError.GOOGLE_HEALTH_SCOPE_MISSING":
    "Hesabında gerekli bir izin eksik. Yeniden bağlanıp istenen tüm izinleri kabul et.",
  "healthError.GOOGLE_HEALTH_API_DISABLED":
    "Google Health API'si uygulamanın projesinde etkin değil. Bu hesabınla ilgili bir sorun değil: yöneticiye haber ver.",
  "healthError.GOOGLE_HEALTH_RATE_LIMITED":
    "Google Health çok fazla istek aldı. Birkaç dakika bekleyip tekrar dene.",
  "healthError.GOOGLE_HEALTH_UNAVAILABLE":
    "Google Health geçici olarak kullanılamıyor. Daha sonra tekrar dene.",
  "healthError.GOOGLE_HEALTH_REJECTED":
    "Google Health isteği reddetti. Tekrar dene; sorun sürerse hesabı yeniden bağla.",
  "healthError.GOOGLE_HEALTH_RESPONSE_INVALID":
    "Google Health beklenmeyen bir yanıt döndürdü. Daha sonra tekrar dene.",
  "healthError.fallback": "Google Health bağlanamadı. Tekrar dene.",
  "sync.reference": "Referans: {id}",
  "sync.databasePersistence":
    "GymHub senkronize edilen verileri kaydedemedi. Bekleyen değişiklikler uygulanmadı.",
  "sync.healthReconnect":
    "Google Health'in Ayarlar'dan yeniden bağlanması gerekiyor.",
  "sync.healthAuthUnavailable":
    "Google Health kimlik doğrulaması geçici olarak kullanılamıyor. Daha sonra tekrar dene.",
  "sync.calendarReconnect": "Google Takvim'in yeniden bağlanması gerekiyor.",
  "sync.calendarUnavailable":
    "Google Takvim geçici olarak kullanılamıyor. Daha sonra tekrar dene.",
  "sync.healthNotLinked":
    "Bu Google hesabına bağlı bir Google Health profili yok.",
  "sync.healthRateLimited":
    "Google Health istek sınırına ulaşıldı. Bazı veriler beklemede kaldı. Birkaç dakika bekleyip tekrar senkronize et.",
  "sync.healthUnavailable":
    "Google Health geçici olarak kullanılamıyor. Daha sonra tekrar dene.",
  "sync.processing":
    "GymHub bazı sağlık aktivitelerini işleyemedi veya eşleştiremedi.",
  "sync.httpRequest":
    "GymHub'a ulaşılamadı. Bağlantını kontrol edip tekrar dene.",
  "sync.ui": "Arayüz senkronizasyonu tamamlayamadı.",

  // Health result pages
  "healthResult.connected": "Google Health bağlandı",
  "healthResult.connectedBody":
    "Sağlık paneli açıldığında sağlık verilerin senkronize edilmeye başlayacak.",
  "healthResult.goHealth": "Sağlık'a git →",
  "healthResult.failed": "Google Health bağlanamadı",
  "healthResult.backSettings": "Ayarlar'a dön →",

  // Health page
  "health.page.title": "Sağlık",
  "health.page.subtitle": "Uyku · Aktivite · Kalp atış hızı",
  "health.page.empty": "Bu dönemde veri yok",
  "health.page.importHistory": "Tüm sağlık geçmişini içe aktar",
  "health.page.widen": "Zaman aralığını genişletmeyi dene.",
  "health.page.syncing": "Senkronize ediliyor…",
  "health.page.syncNow": "Şimdi senkronize et",
  "health.page.syncError": "Sağlık verileri senkronize edilirken hata oluştu",
  "health.page.loadError":
    "Sağlık verilerin yüklenemedi. Bağlantını kontrol edip tekrar dene.",

  // Calendar
  "calendar.weekday.mon": "Pzt",
  "calendar.weekday.tue": "Sal",
  "calendar.weekday.wed": "Çar",
  "calendar.weekday.thu": "Per",
  "calendar.weekday.fri": "Cum",
  "calendar.weekday.sat": "Cmt",
  "calendar.weekday.sun": "Paz",

  // Calendar
  "calendar.title": "Takvim",
  "calendar.header.uploadCardio":
    "Google Health kardiyosunu Google Takvim'e yükle",
  "calendar.header.newEvent": "Yeni gelecek etkinlik",
  "calendar.header.sync": "Google Takvim ve Google Health ile senkronize et",
  "calendar.header.today": "Bugün",

  // Calendar
  "calendar.legend.withHealth": "Sağlık verisi var",
  "calendar.legend.withoutHealth": "Sağlık verisi yok",
  "calendar.legend.planned": "Planlandı",
  "calendar.legend.cardio": "Kardiyo",

  // Calendar
  "calendar.cardio.title": "Kardiyoyu Google Takvim'e yükle",
  "calendar.cardio.subtitle": "Takvim'de etkinliği olmayan sağlık aktiviteleri",
  "calendar.cardio.loadError": "Aktiviteler yüklenirken hata oluştu",
  "calendar.cardio.emptyTitle": "Yüklenmeyi bekleyen kardiyo aktivitesi yok",
  "calendar.cardio.emptyBody":
    "Tüm sağlık aktivitelerinin Google Takvim'de zaten bir etkinliği var veya kayıtlı kardiyo aktiviten yok.",
  "calendar.unread.title": "{n} satır okunamadı",
  "calendar.unread.body":
    "İçe aktarılmadı. Etkinliği Google Takvim'de düzeltip tekrar eşitleyin.",
  "calendar.pending.title": "Google Health'ten içe aktar",
  "calendar.pending.period": "Dönem",
  "calendar.pending.lastDays": "Son {n} gün",
  "calendar.pending.empty": "Bu dönemde içe aktarılacak aktivite yok",
  "calendar.pending.confirm": "{n} aktiviteyi içe aktar",
  "calendar.pending.done": "{n} aktivite içe aktarıldı",
  "calendar.pending.skipped":
    "{n} aktivite artık beklemiyordu, içe aktarılmadı",
  "calendar.pending.error": "Aktiviteler içe aktarılamadı",
  "calendar.write.failed":
    "Antrenman kaydedildi ancak Google Takvim'e ulaşmadı.",
  "calendar.syncDone": "Senkronizasyon tamamlandı",
  "calendar.cardio.uploaded": "Yüklenen",
  "calendar.cardio.failed": "Başarısız",
  "calendar.cardio.alreadyUploaded": "Zaten yüklenmiş",

  // Calendar
  "calendar.cardio.uploading": "Yükleniyor…",

  // Calendar
  "calendar.cardio.selectAll": "Tümünü seç ({count})",
  "calendar.cardio.uploadOne": "{count} aktiviteyi yükle",
  "calendar.cardio.uploadMany": "{count} aktiviteyi yükle",
  "calendar.cardio.uploadSelected": "Seçilenleri yükle",

  // Calendar day detail
  "calendar.grid.planDay": "{date} için antrenman planla",
  "calendar.grid.emptyMonth":
    "Bu ay antrenman yok. Planlamak için bir güne dokun.",
  "calendar.header.lastSynced": "Son eşitleme: {date}",
  "calendar.grid.openDay": "{date} gününü aç: {count} seans",
  "calendar.day.session": "Seans",
  "calendar.day.sourceCalendar": "Takvim",
  "calendar.day.sourceHealth": "Sağlık",
  "calendar.day.editExercises": "Egzersizleri düzenle",
  "calendar.day.saveTime": "Saati kaydet",
  "calendar.day.editTime": "Saati düzenle",
  "calendar.day.deleteTitle": "Bu seans silinsin mi?",
  "calendar.day.deleteBody": "Google Takvim etkinliği de silinecek.",
  "calendar.day.start": "Başlangıç",
  "calendar.day.end": "Bitiş",
  "calendar.day.nextDay": "Ertesi gün biter",
  "calendar.day.muscleGroups": "Kas grupları",

  // Calendar workouts
  "calendar.workout.zones": "Aktif bölgeler · {total} dk",
  "calendar.workout.fatBurn": "Yağ yakımı · {min}dk",
  "calendar.workout.cardioZone": "Kardiyo · {min}dk",
  "calendar.workout.peak": "Zirve · {min}dk",
  "calendar.workout.durShort": "süre",
  "calendar.workout.elevation": "m yükseliş",
  "calendar.workout.noneDone": "Tamamlanan egzersiz yok",
  "calendar.workout.planned": "Planlanan seans",
  "calendar.workout.nonePlanned": "Planlanan egzersiz yok",
  "calendar.edit.completed": "Tamamlandı",
  "calendar.edit.removeSet": "Seti kaldır",
  "calendar.edit.addSet": "set",
  "calendar.edit.fillIn": "{name} için bilgileri doldur",
  "calendar.edit.updated": "Seans güncellendi",
  "calendar.edit.error": "Değişiklikler kaydedilirken hata oluştu",
  "calendar.route.none": "Bu aktivite için GPS rotası yok",
  "calendar.route.error": "Rota yüklenemedi",
  "calendar.route.loading": "Rota yükleniyor…",

  // Set fields
  "set.field.reps": "Tekrar",
  "set.field.weight": "Ağırlık (kg)",
  "set.field.duration": "Süre (sn)",
  "set.field.distance": "Mesafe (m)",

  // Calendar page
  "calendar.deleted": "Etkinlik silindi",
  "calendar.deleteError": "Etkinlik silinemedi",
  "calendar.loadError":
    "Antrenmanların yüklenemedi. Bağlantını kontrol edip tekrar dene.",

  // Calendar page
  "calendar.phase.calendar": "Takvim",
  "calendar.phase.health": "Sağlık",
  "calendar.phase.newActivities": "Yeni aktiviteler",
  "calendar.created.many": "{count} seans başarıyla planlandı",
  "calendar.created.one": "Etkinlik başarıyla oluşturuldu",

  // Calendar: create event
  "calendar.split.backBiceps": "Sırt - Biseps",
  "calendar.split.chestShouldersTriceps": "Göğüs - Omuz - Triseps",
  "calendar.split.legsAbs": "Bacak - Karın",
  "calendar.split.shouldersTriceps": "Omuz - Triseps",
  "calendar.split.chestAbs": "Göğüs - Karın",
  "calendar.split.legs": "Bacak",
  "calendar.create.pickMuscle": "En az bir kas grubu seç",
  "calendar.create.endAfterStart": "Bitiş saati başlangıçtan sonra olmalı",
  "calendar.create.splitDays": "{n} günlük split",

  // Calendar: create event
  "calendar.create.planWeek": "Haftayı planla",
  "calendar.create.create": "Etkinlik oluştur",

  // Calendar: create event
  "calendar.create.selectDate": "Tarih seç",
  "calendar.create.noMuscles": "Henüz kas grubu yok",
  "calendar.create.loadingMuscles": "Kas grupları yükleniyor…",
  "calendar.create.date": "Tarih",
  "calendar.create.splitType": "Split türü",
  "calendar.create.startTime": "Başlangıç saati",
  "calendar.create.title": "Yeni etkinlik",
  "calendar.create.subtitle": "Gelecek planlaması",
  "calendar.create.single": "Tek etkinlik",
  "calendar.create.weekly": "Haftalık planlama",
  "calendar.create.error": "Etkinlikler oluşturulurken hata oluştu",

  // Units
  "unit.kg": "kg",
  "unit.reps": "tekrar",
  "unit.seconds": "sn",
  "unit.minutes": "dk",

  // Exercise modal
  "exercise.modal.playVideo": "{n}. videoyu oynat",
  "exercise.modal.playNotice": "Oynattığında YouTube IP adresini alır.",
  "exercise.modal.videoTitle": "{name} video {n}",
  "exercise.modal.watchOnYoutube": "{n}. videoyu YouTube'da izle",
  "exercise.modal.mediaError": "Medya dosyaları yüklenirken hata oluştu",
  "exercise.modal.noMedia": "Bu egzersiz için medya yok",

  // Exercises page
  "exercises.countOne": "{count} egzersiz",
  "exercises.countMany": "{count} egzersiz",

  // Exercises page
  "exercises.subtitle": "Kişisel rekorlar ve medya içeren egzersiz kütüphanesi",
  "exercises.all": "Tümü",
  "exercises.emptyTitle": "Egzersiz yok",
  "exercises.emptyBody":
    "Egzersiz kütüphaneni görmek için antrenmanlarını Google Takvim'den senkronize et.",
  "exercises.noRecord": "Rekor yok",

  // Exercise request CTA
  "exercises.cta.title": "Egzersizini bulamıyor musun?",
  "exercises.cta.body": "Talep et, yönetici kataloğa eklesin",
  "exercises.cta.exercise": "Egzersiz talep et",
  "exercises.cta.muscle": "Kas talep et",

  // Exercise data
  "exercises.refreshError": "Egzersizler güncellenirken hata oluştu",

  // Workouts
  "workouts.loadOlder": "Önceki seansları göster",
  "workouts.olderError": "Önceki seanslar yüklenemedi",
  "workouts.page": "Sayfa {current} / {total}",
  "workouts.mode.or": "VEYA",
  "workouts.mode.and": "VE",
  "workouts.today": "Bugün",
  "workouts.tomorrow": "Yarın",
  "workouts.exerciseCount": "{count} egzersiz",
  "workouts.zones": "Aktif bölgeler ({total} dk)",
  "workouts.zoneFatBurnTitle": "Yağ yakımı: {min} dk",
  "workouts.zoneCardioTitle": "Kardiyo: {min} dk",
  "workouts.zonePeakTitle": "Zirve: {min} dk",
  "workouts.zoneFat": "Yağ {min}dk",
  "workouts.zoneCardio": "Kardiyo {min}dk",
  "workouts.zonePeak": "Zirve {min}dk",

  // Workouts page
  "nav.workouts": "Antrenmanlar",
  "workouts.subtitle": "Seans geçmişi — Google Takvim'den senkronize edildi",
  "workouts.from": "Başlangıç",
  "workouts.to": "Bitiş",
  "workouts.invalidRange": "Bitiş tarihi başlangıçtan önce",
  "workouts.filters": "Filtreler",
  "workouts.clear": "Temizle",
  "workouts.byMuscle": "Kasa göre",
  "workouts.emptyTitle": "Antrenman yok",
  "workouts.emptyBody":
    "Seanslarını Ayarlar'dan Google Takvim ile senkronize et.",
  "workouts.goSettings": "Ayarlar'a git",
  "workouts.noResults": "Sonuç yok",
  "workouts.noMatch": "Etkin filtrelerle eşleşen antrenman yok.",
  "workouts.clearFilters": "Filtreleri temizle",
  "workouts.upcoming": "Yaklaşanlar",

  // Workout health metrics
  "workouts.metric.duration": "Süre",
  "workouts.metric.calories": "Kalori",
  "workouts.metric.avgHr": "Ort. nabız",
  "workouts.metric.distance": "Mesafe",

  // Workout card
  "workouts.defaultTitle": "Antrenman",
  "workouts.exercisesWord": "egzersiz",

  // Settings: create calendar
  "settings.createCalendar.nameRequired": "Takvim için bir ad yaz",
  "settings.createCalendar.error": "Takvim oluşturulamadı. Tekrar dene.",
  "settings.createCalendar.open": "Yeni takvim oluştur",
  "settings.createCalendar.name": "Takvim adı",
  "common.create": "Oluştur",

  // Settings: feedback
  "settings.feedback.tooShort": "Mesaj en az 5 karakter olmalı",
  "settings.feedback.thanksToast": "Geri bildirimin için teşekkürler!",
  "settings.feedback.error": "Geri bildirim gönderilemedi",
  "settings.feedback.title": "Geri bildirim gönder",
  "settings.feedback.subtitle":
    "Öneri, hata veya iyileştirme fikirlerini bize ilet",
  "settings.feedback.thanks": "Mesajın için teşekkürler!",
  "settings.feedback.thanksBody":
    "Geri bildirimin GymHub'ı geliştirmeye yardımcı olur.",
  "settings.feedback.another": "Bir tane daha gönder",
  "settings.feedback.rating": "Puan (isteğe bağlı)",
  "settings.feedback.message": "Mesaj *",
  "settings.feedback.placeholder": "Önerini veya yorumunu yaz…",

  // Settings: feedback
  "settings.feedback.stars": "{count} yıldız",

  // Settings: data reset
  "settings.reset.reformatted":
    "Takvim güncellendi: {updated} etkinlik yeniden biçimlendirildi",
  "settings.reset.reformattedFailed":
    "Takvim güncellendi: {updated} etkinlik yeniden biçimlendirildi, {failed} başarısız",

  // Settings: data reset
  "settings.reset.reformatTitle": "Google Takvim'i yeniden biçimlendir",
  "settings.reset.reformatBody":
    "Veritabanı geçişlerini uygular ve tüm takvim etkinliklerinin açıklamasını güncel biçimle yeniden yazar.",
  "settings.reset.reformatConfirm":
    "Bu işlem Google Takvim'deki tüm etkinliklerinin açıklamasını yeniden yazar. Takvim yeniden biçimlendirilsin mi?",
  "settings.reset.reformatting": "Yeniden biçimlendiriliyor...",
  "settings.reset.reformat": "Takvimi yeniden biçimlendir",
  "settings.reset.reformatError":
    "Takvim yeniden biçimlendirilirken hata oluştu",

  // Common
  "common.confirm": "Onayla",

  // Login
  "login.authError":
    "Google ile kimlik doğrulama hatası. Bağlantını kontrol et.",
  "login.googleError": "Google ile giriş hatası. Tekrar dene.",
  "login.popupBlocked":
    "Tarayıcınız Google penceresini engelledi. Düğmeye tekrar basın.",
  "login.feature.sync": "Google Takvim senkronizasyonu",
  "login.feature.analytics": "Gerçek zamanlı analizler",
  "login.feature.health": "Google Health entegrasyonu",
  "login.tagline": "Gelişmiş antrenman zekâsı",
  "login.signingIn": "Giriş yapılıyor...",
  "login.signIn": "Google ile giriş yap",
  "login.protocol": "Protokol v2.0 • 2026",
  "login.privacy": "Gizlilik politikası",
  "login.terms": "Hizmet şartları",

  // Exercise requests
  "exercises.request.sent": "Talep başarıyla gönderildi",

  // Exercise requests
  "exercises.request.sending": "Gönderiliyor...",
  "exercises.request.submit": "Talebi gönder",

  // Exercise requests
  "common.select": "Seç",
  "exercises.request.error": "Talep gönderilirken hata oluştu",
  "exercises.request.muscleGroup": "Kas grubu",
  "exercises.request.exerciseName": "Egzersiz adı",
  "exercises.request.exercisePlaceholder": "örn. Bench press",
  "exercises.request.muscleTitle": "Egzersizle birlikte kas talep et",
  "exercises.request.muscleName": "Kas grubu adı",
  "exercises.request.musclePlaceholder": "örn. Ön kol",
  "exercises.request.firstExercise": "İlk egzersiz",
  "exercises.request.firstPlaceholder": "örn. Bilek curl",

  // Admin: feedback
  "admin.feedback.error": "Geri bildirimler yüklenirken hata oluştu.",
  "admin.feedback.empty": "Henüz kullanıcı geri bildirimi yok.",
  "admin.feedback.noName": "Adsız",

  // Settings: health connection
  "settings.healthConn.connectError": "Google Health bağlanırken hata oluştu",
  "settings.healthConn.disconnected":
    "Google Health bağlantısı başarıyla kesildi",
  "settings.healthConn.disconnectError":
    "Google Health bağlantısı kesilirken hata oluştu",
  "settings.healthConn.subtitle": "Nabız, kalori, uyku ve aktivite dakikaları",
  "settings.healthConn.active": "Etkin",
  "settings.healthConn.checkError": "Bağlantı kontrol edilemedi",
  "settings.healthConn.reconnectTitle": "Hesabını yeniden bağlaman gerekiyor",
  "settings.healthConn.none": "Bağlı cihaz yok",
  "settings.healthConn.reconnectBody":
    "Önceki bağlantı artık kullanılamıyor. Senkronizasyona devam etmek için Google Health'i bağla; önceki verilerin korunur.",
  "settings.healthConn.reconnect": "Google Health ile yeniden bağlan",
  "settings.healthConn.link": "Google Health'i bağla",
  "settings.healthConn.incomplete": "Eksik izinler",
  "settings.healthConn.connected": "Hizmet bağlı",
  "settings.healthConn.missingPerms": "Bazı izinlerin onaylanması gerekiyor",
  "settings.healthConn.syncActive": "Biyometrik senkronizasyon etkin",
  "settings.healthConn.grantPerms": "İzinleri ver",
  "settings.healthConn.grant": "Ver",
  "settings.healthConn.confirmDisconnect":
    "Bağlantı kesilsin mi? Zaten senkronize edilmiş veriler korunur.",
  "settings.healthConn.unlink": "Cihaz bağlantısını kaldır",

  // Settings: health connection
  "settings.healthConn.noLocation":
    "Konum izni olmadan antrenmanlarının GPS rotaları gösterilmez.",

  // Settings: exercise requests
  "settings.requests.newMuscle": "Yeni grup: {name}",
  "settings.requests.muscle": "Kas: {name}",
  "settings.requests.rejected": "Reddedilenler ({count})",
  "settings.requests.approved": "Onaylananlar ({count})",

  // Settings: exercise requests
  "settings.requests.updated": "Talep güncellendi",
  "settings.requests.updateError": "Talep güncellenirken hata oluştu",
  "common.saving": "Kaydediliyor...",
  "settings.requests.confirmDelete": "Bu bekleyen talep silinsin mi?",
  "settings.requests.deleted": "Talep silindi",
  "settings.requests.deleteError": "Talep silinirken hata oluştu",
  "settings.requests.title": "Egzersiz talepleri",
  "settings.requests.subtitle": "Yöneticiye yeni egzersiz veya kas grubu öner",
  "settings.requests.musclesError":
    "Kaslar yüklenirken hata oluştu — sunucu başlatılıyor",
  "settings.requests.loadError": "Talepler yüklenirken hata oluştu",
  "settings.requests.pendingHeader": "Bekleyenler",
  "settings.requests.pending": "Bekliyor",
  "settings.requests.editName": "Adı düzenle",
  "settings.requests.rejectedOne": "Reddedildi",
  "settings.requests.approvedOne": "Onaylandı",

  // Admin panel
  "admin.requests.muscle": "Kas: {name}",
  "admin.requests.newMuscle": "Yeni kas: {name}",
  "admin.requests.reason": "Neden: {reason}",
  "admin.filter.pending": "Bekleyenler",
  "admin.filter.approved": "Onaylananlar",
  "admin.filter.rejected": "Reddedilenler",

  // Admin panel
  "admin.tab.library": "Kütüphane",
  "admin.tab.standardize": "Standartlaştır",
  "admin.tab.requests": "Talepler",
  "admin.tab.data": "Veriler",
  "admin.tab.feedback": "Geri bildirim",

  // Admin panel
  "admin.selectMuscle": "Kas seç",
  "admin.editError": "Talep düzenlenirken hata oluştu",
  "admin.editBeforeApprove": "Onaylamadan önce düzenle",
  "admin.approved": "Talep onaylandı",
  "admin.approveError": "Onaylanırken hata oluştu",
  "admin.rejected": "Talep reddedildi",
  "admin.rejectError": "Reddedilirken hata oluştu",
  "admin.requests.loadError": "Talepler yüklenemedi",
  "admin.requests.empty": "Talep yok",
  "admin.reasonPlaceholder": "Neden (isteğe bağlı)",
  "admin.approve": "Onayla",
  "admin.reject": "Reddet",
  "admin.title": "Yönetim paneli",
  "admin.subtitle": "Kütüphane, standartlaştırma ve veri yönetimi",

  // Onboarding
  "onboarding.analytics.description":
    "Dönemin KPI'ları: antrenmanlar, hacim, süre ve rekorlar. Grafikler haftalık sıklığı, seans başına hacmi ve yük ilerlemesini gösterir.",
  "onboarding.analytics.label": "Analiz",
  "onboarding.analytics.title": "Analiz paneli",
  "onboarding.calendar.description":
    "Google Takvim ile senkronize et. Senkronize etmek için ↺, gelecek etkinlikler oluşturmak için + ve Google Health kardiyosunu Takvim'e yüklemek için ↑ kullan.",
  "onboarding.calendar.label": "Takvim",
  "onboarding.calendar.title": "Antrenman takvimi",
  "onboarding.done.description":
    "Ayarlar'dan Google Takvim ve Google Health'i bağlayarak başla. Eğitime ihtiyaç duyarsan her zaman orada bulabilirsin.",
  "onboarding.done.label": "Hazır!",
  "onboarding.done.title": "Artık GymHub'ı tanıyorsun!",
  "onboarding.exercises.description":
    "Kasa göre düzenlenmiş egzersizler ve kişisel rekorların. YouTube videolarını ve referans görselleri görmek için herhangi bir karta dokun.",
  "onboarding.exercises.label": "Egzersizler",
  "onboarding.exercises.title": "Egzersiz kütüphanesi",
  "onboarding.health.description":
    "Adımları, kalp atış hızını, uykuyu, kaloriyi ve aktif bölgeleri tek panelde görmek için Ayarlar'dan Google Health'i bağla.",
  "onboarding.health.label": "Sağlık",
  "onboarding.health.title": "Sağlık metrikleri",
  "onboarding.history.description":
    "Geçmiş ve gelecek tüm antrenmanların. Kasa veya sağlık verisine göre filtrele. Medya sayfasını açmak için herhangi bir egzersize dokun.",
  "onboarding.history.label": "Geçmiş",
  "onboarding.history.title": "Antrenman geçmişi",
  "onboarding.profile.description":
    "GymChat'in yükler ve ilerleme konusunda daha isabetli öneriler verebilmesi için Ayarlar'a boyunu ekle. İsteğe bağlı — bu adımı atlayabilirsin.",
  "onboarding.profile.label": "Profil",
  "onboarding.profile.title": "Profilini tamamla",
  "onboarding.welcome.description":
    "Bu eğitim seni ana bölümlerde gezdirecek. Gezinmek için İleri'ye veya sekmelere dokun.",
  "onboarding.welcome.label": "Başlangıç",
  "onboarding.welcome.title": "GymHub'a hoş geldin!",

  // Onboarding
  "onboarding.start": "Başla!",
  "common.next": "İleri",

  // Chat
  "chat.error.noSession": "Oturum açılmadı. Lütfen giriş yap.",
  "chat.error.noMessage": "Gönderilecek mesaj yok.",
  "chat.error.connect": "GymChat'e bağlanılamadı.",
  "chat.error.connectionLost": "GymChat bağlantısı koptu. Tekrar dene.",
  "chat.error.http": "Sunucu hatası ({status})",
  "chat.error.unknown": "Bilinmeyen hata",
  "chat.error.assistant": "Yapay zekâ asistanına bağlanılamadı.",
  "chat.card.fallbackTitle": "İçerik",
  "chat.card.pr.previous": "Önceki: {value}, {date}",
  "chat.card.summary.open": "Antrenmanı aç",
  "chat.card.summary.record": "Rekor",
  "chat.card.unsupported":
    "Bu içeriği görmek için uygulamanın güncellenmesi gerekiyor.",
  "chat.status.reading_data": "Verilerine bakılıyor…",
  "chat.status.building_chart": "Grafik hazırlanıyor…",
  "chat.status.building_plan": "Plan hazırlanıyor…",
  "chat.card.chart.empty": "Bu dönemde veri yok",
  "chat.card.chart.error": "Grafik yüklenemedi.",
  "chat.card.chart.viewTable": "Tablo olarak göster",
  "chat.card.chart.hideTable": "Tabloyu gizle",
  "chat.card.chart.asOf": "{date} tarihli veri",
  "chat.card.chart.col.date": "Tarih",
  "chat.card.chart.col.week": "Hafta",
  "chat.card.chart.col.volume": "Hacim (kg)",
  "chat.card.chart.col.muscle": "Kas",
  "chat.card.chart.col.count": "Antrenman",
  "chat.card.chart.col.duration": "Süre (dk)",
  "chat.card.chart.col.value": "Değer",
  "chat.card.chart.col.unit": "Birim",
  "chat.card.chart.col.efficiency": "Verimlilik (%)",
  "chat.unlimited": "Sınırsız",
  "chat.subtitle": "Fitness asistanı",
  "chat.memory.aria": "Asistan belleği",
  "chat.memory.proposal": "Bunu hatırlayayım mı?",
  "chat.memory.accept": "Hatırla",
  "chat.memory.reject": "Hayır",
  "chat.memory.title": "Bellek",
  "chat.clearConfirm": "Tüm geçmiş silinsin mi?",
  "chat.clearError": "Geçmiş silinemedi",
  "chat.memory.deleteConfirm": "Bu anı silinsin mi?",
  "chat.memory.deleteError": "Anı silinemedi",
  "chat.clear": "Geçmişi sil",
  "chat.close": "Asistanı kapat",
  "chat.memory.add": "Ekle",
  "chat.memory.keyPlaceholder": "Anahtar (örn: hedef)",
  "chat.memory.valuePlaceholder": "Değer (örn: kas kazanmak)",
  "chat.memory.saveError": "Anı kaydedilemedi",
  "chat.memory.empty": "Henüz kayıtlı anı yok",
  "chat.memory.edit": "Anıyı düzenle: {key}",
  "chat.memory.delete": "Anıyı sil: {key}",
  "chat.startFailed": "Asistan başlatılamadı",
  "chat.startFailedBody":
    "GymChat {seconds} sn sonra hâlâ yanıt vermiyor. Hizmet kapalı olabilir veya yeniden başlıyor olabilir. Birkaç saniye sonra tekrar dene.",
  "chat.starting": "Asistan başlatılıyor…",
  "chat.startingBody":
    "Asistan sunucusu henüz yanıt vermiyor. GymChat bağlanmayı denemeyi sürdürüyor.",
  "chat.greeting": "Merhaba, {name}",
  "chat.emptyHint":
    "Antrenmanların, rekorların veya sağlığın hakkında sor ya da bir grafik veya haftalık plan iste.",
  "chat.limitReached": "Sınıra ulaşıldı",
  "chat.limitUsed": "{used}/{limit} sorgu kullandın.",
  "chat.limitAvailable": "{time} sonra kullanılabilir.",
  "chat.placeholder": "Bir mesaj yaz...",
  "chat.send": "Mesaj gönder",
  "chat.example.month": "Bu ay kaç antrenman yaptım?",
  "chat.example.record": "Bench press rekorum nedir?",
  "chat.example.cardio": "Google Health'teki bekleyen kardiyoları yükle",
  "chat.example.neglected": "Hangi kaslarımı ihmal ediyorum?",

  // Layout
  "layout.openAssistant": "Yapay zekâ asistanını aç",
  "settings.calendarsError": "Takvimler yüklenirken hata oluştu",

  // Standardize exercises
  "standardize.search": "{muscle} içinde ara…",
  "standardize.selected": "Seçilenler ({count})",
  "standardize.merge": "Birleştir ({count})",
  "standardize.pickTwo": "En az 2 egzersiz seç",
  "standardize.needName": "Standart adı yaz",
  "standardize.error": "Standartlaştırma hatası",
  "standardize.loadError": "Egzersizler yüklenemedi",
  "standardize.noMatches": "Eşleşme yok",
  "standardize.noExercises": "Egzersiz yok",
  "standardize.hint":
    "Birleştirmek için eş değer iki veya daha fazla egzersize tıkla",
  "standardize.mixedMuscles": "Farklı kas gruplarından egzersizler",
  "standardize.canonicalName": "Standart ad",
  "standardize.canonicalPlaceholder": "örn: bench press",
  "standardize.title": "Egzersizleri standartlaştır",
  "standardize.subtitle":
    "Eş değer egzersizleri seç ve tek bir standart ad altında birleştir",

  // Exercise search
  "exercises.search.placeholder": "Egzersizi ada göre ara…",
  "exercises.search.label": "Egzersiz ara",
  "exercises.search.clear": "Aramayı temizle",
  "exercises.search.muscleFilter": "Kasa göre filtrele",
  "exercises.search.error": "Katalogda arama yapılamadı",
  "exercises.search.empty": "Aramanla eşleşen egzersiz yok",
  "exercises.search.count": "{shown} / {total}",
  "exercises.search.more": "Daha fazla göster",
  "exercises.search.alias": "ayrıca «{name}»",
  "exercises.search.add": "Egzersiz ekle",
  "exercises.search.library": "Egzersiz kütüphanesi",
  "exercises.search.libraryHint": "Tüm katalogda ara, İngilizce adlar dahil",

  // Admin catalog
  "admin.catalog.hint":
    "Salt okunur katalog. Yeni egzersizler taleplerle gelir; kopyalar «Standartlaştır» ve «Bekleyenler» bölümlerinde birleştirilir.",

  // Exercises page
  "exercises.other": "Diğer",
  "exercises.search.toggle": "Kütüphanede ara",

  // Sync summaries (built from the counts the backend returns)
  "calendar.sync.matched": "{n} eşleşti",
  "calendar.sync.calendarUpdated": "{n} Takvim'de güncellendi",
  "calendar.sync.rematched": "{n} yeniden eşleşti (yeni veri)",
  "calendar.sync.notFound": "{n} eşleşme yok",
  "calendar.sync.failed": "{n} hatalı",
  "calendar.sync.pending": "{n} beklemede (istek sınırı)",
  "calendar.sync.added": "{n} aktivite takvime eklendi",
  "calendar.sync.healthSummary": "Sağlık senkronizasyonu: {parts}.",
  "calendar.sync.activitiesSummary":
    "Sağlık aktiviteleri senkronizasyonu: {parts}.",
  "calendar.import.full":
    "Google Takvim'den {n} antrenman senkronize edildi (tam).",
  "calendar.import.incremental":
    "Google Takvim'den {n} antrenman senkronize edildi (artımlı).",
  "calendar.import.deleted": "({n} sahipsiz antrenman silindi)",
  "calendar.import.kept":
    "({n} değiştirilmeden bırakıldı: etkinlikte tanınmayan egzersiz satırları)",
  "standardize.merged":
    "{merged} egzersiz “{name}” altında birleştirildi. {workouts} antrenman güncellendi.",
};

const legal: Record<LegalKind, LegalDocument> = {
  privacy: {
    title: "Gizlilik Politikası",
    updated: "Son güncelleme: 27 Aralık 2026",
    translationNote: "Bu metin İngilizce metnin makine çevirisidir.",
    sections: [
      {
        heading: "1. Giriş",
        blocks: [
          {
            p: `GymHub, antrenmanları kaydedip planlamak, antrenman analizlerini görmek ve bir yapay zekâ asistanıyla sohbet etmek için kişisel bir fitness platformudur. Burada açıklanan verilerin nasıl kullanılacağına GymHub karar verir. İletişim: ${EMAIL}`,
          },
        ],
      },
      {
        heading: "2. Topladığımız Veriler",
        blocks: [
          {
            ul: [
              "**Google hesabı**: giriş yaptığında alınan adın, e-posta adresin, profil fotoğrafın ve Google hesap kimliğin.",
              "**Girdiğin bilgiler**: boyun, dilin, kilo ve vücut yağı kayıtların, antrenmanların (egzersizler, setler, tekrarlar, ağırlıklar ve saatler), planlanan seanslar, seans notları, geri bildirimler ve egzersiz talepleri.",
              "**Google Takvim** (isteğe bağlı): erişim yalnızca bağladığında istenir. GymHub takvimlerini listeler, yeni bir takvim oluşturabilir, seçtiğin takvimin (seçmezsen ana takvimin) etkinliklerinden antrenmanları içe aktarır ve orada antrenman etkinlikleri oluşturur, düzenler ve siler. Bir seansın sağlık verileri bu etkinliklere yalnızca Ayarlar'da açarsan yazılır.",
              "**Google Health** (isteğe bağlı): egzersiz seansları, günlük aktivite (adım, kat, mesafe, kalori ve aktif dakikalar), nabız ve uyku. GPS rotaları, bir aktiviteyi açtığında haritayı çizmek için Google Health'ten istenir ve GymHub tarafından saklanmaz.",
              "**Yapay zekâ asistanı** (isteğe bağlı): mesajların ve yanıtları, saklanmasını onayladığın bilgiler (anılar) ve kullanım sınırını uygulamak için mesaj gönderme zamanların.",
              "**Teknik veriler**: bir oturum çerezi, tarayıcında tutulan tercihler ve e-posta adresini içerebilen sunucu kayıtları.",
            ],
          },
        ],
      },
      {
        heading: "3. Verileri Neden ve Hangi Hukuki Dayanakla Kullanıyoruz",
        blocks: [
          {
            ul: [
              "Hesabını, antrenmanlarını ve analizlerini işletmek için: istediğin hizmeti sunmak için gereklidir.",
              "Google Takvim ve Google Health'i bağlamak ve asistanı kullanmak için: Google'a yetki vererek ve uygulama içinde verdiğin, geri çekebileceğin açık rızan.",
              "Hizmeti güvende tutmak, kötüye kullanımı sınırlamak ve hataları gidermek için: meşru menfaatimiz.",
              "Verilerini satmayız ve reklam için kullanmayız.",
            ],
          },
        ],
      },
      {
        heading: "4. Yapay Zekâ Asistanı",
        blocks: [
          {
            p: "Asistan Google Gemini ile çalışır ve 18 yaşından büyükler içindir. Bir mesaj gönderdiğinde GymHub; mesajını, son konuşmayı, adını ve antrenman verilerini Google'a gönderir. Boyun, kilon, vücut yağın, uykun, nabzın, kalorilerin, Google Health verilerin ve kayıtlı anıların yalnızca asistanda sağlık verilerine de izin verirsen gönderilir.",
          },
          {
            p: "Bir hedef veya kısıt gibi bir anı önerebilir: yalnızca onaylarsan kaydedilir. Önerilen bir plan takvimine yalnızca düğmeye bastığında eklenir. Sohbet geçmişini temizleyebilir ve anıları sohbetten silebilirsin.",
          },
          {
            p: "Yanıtları otomatik üretilir, yanlış olabilir ve tıbbi tavsiye değildir.",
          },
        ],
      },
      {
        heading: "5. Verilerini Kimler Alır",
        blocks: [
          {
            p: "Aşağıdaki sağlayıcıları kullanıyoruz; bunlar verileri ülkenin dışında, Avrupa Ekonomik Alanı dışında da işleyebilir:",
          },
          {
            ul: [
              "**Google**: giriş, Google Takvim, Google Health ve asistanın Gemini modeli.",
              "**Oracle Cloud**: sunucuyu ve veritabanını barındırır.",
              "**Cloudflare**: tarayıcın ile sunucu arasındaki trafik buradan geçer.",
              "**Backblaze B2**: veritabanının sunucu dışındaki yedeklerini saklar.",
              "**Tarayıcının doğrudan yüklediği içerik** (sağlayıcı IP adresini görür): Google (giriş ve sayfa kaynakları, profil fotoğrafın), YouTube (egzersiz videoları; oynat'a bastığında veya yüklenmesine izin verirsen), OpenStreetMap (rotanın bulunduğu bölgenin harita parçaları) ve bazı egzersiz görsellerini barındıran siteler.",
            ],
          },
          {
            p: "GymHub yöneticileri gönderdiğin geri bildirimleri ve egzersiz taleplerini, gönderen bilgisiyle birlikte okuyabilir.",
          },
        ],
      },
      {
        heading: "6. Saklama ve Güvenlik",
        blocks: [
          {
            p: "Verilerin Oracle Cloud üzerindeki bir sanal sunucuda bulunan PostgreSQL veritabanında saklanır. Google Health ve Google Takvim erişim belirteçleri şifreli saklanır.",
          },
        ],
      },
      {
        heading: "7. Google API Hizmetleri Kullanıcı Verileri Politikası",
        blocks: [
          {
            p: "GymHub'ın Google API'lerinden aldığı bilgileri kullanımı, Sınırlı Kullanım şartları dâhil [Google API Hizmetleri Kullanıcı Verileri Politikası](https://developers.google.com/terms/api-services-user-data-policy)'na uygundur.",
          },
        ],
      },
      {
        heading: "8. Seçeneklerin ve Hakların",
        blocks: [
          {
            ul: [
              "Uygulamada her izni geri çekebilir, antrenmanları ve kilo kayıtlarını silebilir, sohbet geçmişini temizleyebilir, anıları silebilir ve Google Takvim veya Google Health bağlantısını kesebilirsin. Bağlantıyı kesmek, daha önce eşitlenen verileri silmez.",
              "Ayarlar'dan ayrıca verilerini indirebilir, Google Health'ten içe aktarılanları silebilir ve tüm cihazlarda oturumu kapatabilirsin.",
              "Ayarlar'dan hesabını silebilirsin. Google Takvim'indeki etkinlikler, silinmesini istemedikçe kalır.",
              "Verilerine erişmeyi, düzeltilmesini, silinmesini, kullanımının kısıtlanmasını veya bir kopyasını isteyebilir, işlenmesine itiraz edebilir ve rızanı geri çekebilirsin. Veri koruma kurumuna şikâyette de bulunabilirsin.",
            ],
          },
        ],
      },
      {
        heading: "9. Veri Saklama Süresi",
        blocks: [
          {
            p: "Yapay zekâ asistanıyla olan mesajlar, senin mesajların ve asistanın yanıtları, gönderildikten 12 ay sonra, ne zaman gönderdiğine dair kayıtla birlikte silinir. Diğer veriler, sen silene veya silmemizi isteyene kadar saklanır. Yedekler, silinen verilerin bir kopyasını yenilenene kadar tutar. Oturum çerezinin süresi 30 gün sonra dolar. Google Takvim'ine yazılan etkinlikler Google hesabında kalır.",
          },
        ],
      },
      {
        heading: "10. İletişim",
        blocks: [
          {
            p: `Gizlilikle ilgili her soru veya talep için bize ulaş: ${EMAIL}`,
          },
        ],
      },
    ],
  },
  terms: {
    title: "Kullanım Şartları",
    updated: "Son güncelleme: 27 Aralık 2026",
    translationNote: "Bu metin İngilizce metnin makine çevirisidir.",
    sections: [
      {
        heading: "1. Şartların Kabulü",
        blocks: [
          {
            p: "GymHub'a (\"Hizmet\") erişerek veya onu kullanarak bu Kullanım Şartları'nı kabul edersin. Kabul etmiyorsan Hizmeti kullanma.",
          },
        ],
      },
      {
        heading: "2. Hizmetin Tanımı",
        blocks: [
          {
            p: "GymHub; antrenmanları kaydedip planlamanı, analizleri görmeni, bir yapay zekâ asistanı kullanmanı ve aynı zamanda yazdığı Google Takvim ile Google Health ile eşitlemeni sağlayan kişisel bir fitness takip platformudur. Hizmet kişisel ve ticari olmayan kullanım için ücretsizdir.",
          },
        ],
      },
      {
        heading: "3. Kullanıcı Hesapları",
        blocks: [
          {
            ul: [
              "Geçerli bir Google hesabıyla giriş yapmalısın. Hesabının güvenliğinden sen sorumlusun.",
              "Hizmeti hukuka aykırı amaçlarla veya başkalarına zarar verebilecek şekilde kullanmamayı kabul edersin.",
            ],
          },
        ],
      },
      {
        heading: "4. Üçüncü Taraf Entegrasyonları",
        blocks: [
          {
            p: "Hizmet; Google Takvim, Google Health ve Google Gemini ile bütünleşir. Bu entegrasyonların kullanımı ayrıca Google'ın Kullanım Şartları ve Gizlilik Politikalarına tabidir. GymHub, Google LLC ile bağlantılı değildir.",
          },
        ],
      },
      {
        heading: "5. Yapay Zekâ Asistanı",
        blocks: [
          {
            p: "Asistanın yanıtları Google Gemini tarafından otomatik üretilir. Yanlış veya eksik olabilir ve bir uzmanın tıbbi, beslenme ya da antrenman tavsiyesi yerine geçmez. Uygulamadan önce kontrol et; ağrı, sakatlık veya sağlık sorunlarında bir uzmana danış. Mesaj sayısı sınırlandırılabilir.",
          },
        ],
      },
      {
        heading: "6. Veri ve Gizlilik",
        blocks: [
          {
            p: "Hizmeti kullanımın ayrıca, bu Şartlara atıf yoluyla dâhil edilen [Gizlilik Politikası](/privacy)'na tabidir.",
          },
        ],
      },
      {
        heading: "7. Garanti Reddi",
        blocks: [
          {
            p: 'Hizmet, açık veya zımni hiçbir garanti olmaksızın "olduğu gibi" sunulur. Kesintisiz, hatasız veya güvenli olacağını garanti etmeyiz. Uygulamadaki fitness verileri yalnızca bilgilendirme amaçlıdır ve tıbbi tavsiye değildir.',
          },
        ],
      },
      {
        heading: "8. Sorumluluğun Sınırlandırılması",
        blocks: [
          {
            p: "Yasaların izin verdiği en geniş ölçüde GymHub ve geliştiricisi, Hizmeti kullanmandan doğan dolaylı, arızi veya sonuç olarak ortaya çıkan zararlardan sorumlu değildir.",
          },
        ],
      },
      {
        heading: "9. Şartlarda Değişiklikler",
        blocks: [
          {
            p: "Bu Şartları zaman zaman güncelleyebiliriz. Değişiklikler yayımlandıktan sonra Hizmeti kullanmaya devam etmen, onları kabul ettiğin anlamına gelir.",
          },
        ],
      },
      {
        heading: "10. İletişim",
        blocks: [
          {
            p: `Bu Şartlarla ilgili soruların mı var? Bize ulaş: ${EMAIL}`,
          },
        ],
      },
    ],
  },
};

export default defineLocale({
  code: "tr",
  nativeName: "Türkçe",
  intlTag: "tr-TR",
  dateFns,
  messages,
  legal,
});
