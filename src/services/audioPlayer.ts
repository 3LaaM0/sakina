import { Audio } from 'expo-av';

export interface MuadhinOption {
  id: string;
  nameAr: string;
  locationAr: string;
  audioUrl: string;
}

export interface ReciterOption {
  id: string;
  nameAr: string;
  subnameAr: string;
  subfolder: string; // EveryAyah CDN subfolder
}

export const MUADHIN_LIST: MuadhinOption[] = [
  {
    id: 'abdul_basit',
    nameAr: 'الشيخ عبد الباسط عبد الصمد',
    locationAr: 'مصر - قاهرة المعز',
    audioUrl: 'https://cdn.alafasy.com/azan/abdulbasit.mp3',
  },
  {
    id: 'al_minshawi',
    nameAr: 'الشيخ محمد صديق المنشاوي',
    locationAr: 'مصر - ترتيل خاشع',
    audioUrl: 'https://cdn.alafasy.com/azan/minshawi.mp3',
  },
  {
    id: 'ali_mulla',
    nameAr: 'الشيخ علي أحمد ملا',
    locationAr: 'مؤذن المسجد الحرام بمكة',
    audioUrl: 'https://cdn.alafasy.com/azan/ali_mulla.mp3',
  },
  {
    id: 'madinah_azan',
    nameAr: 'أذان المسجد النبوي الشريف',
    locationAr: 'المدينة المنورة',
    audioUrl: 'https://cdn.alafasy.com/azan/madina.mp3',
  },
  {
    id: 'alafasy',
    nameAr: 'الشيخ مشاري راشد العفاسي',
    locationAr: 'الكويت',
    audioUrl: 'https://cdn.alafasy.com/azan/alafasy.mp3',
  },
  {
    id: 'mustafa_ismail',
    nameAr: 'الشيخ مصطفى إسماعيل',
    locationAr: 'مصر - مقام بياتي رصين',
    audioUrl: 'https://cdn.alafasy.com/azan/mustafa_ismail.mp3',
  },
];

export const RECITERS_LIST: ReciterOption[] = [
  {
    id: 'husary',
    nameAr: 'الشيخ محمود خليل الحصري',
    subnameAr: 'المصحف المرتل (رواية حفص)',
    subfolder: 'Husary_128kbps',
  },
  {
    id: 'minshawi',
    nameAr: 'الشيخ محمد صديق المنشاوي',
    subnameAr: 'المصحف المرتل',
    subfolder: 'Minshawy_Murattal_128kbps',
  },
  {
    id: 'alafasy',
    nameAr: 'الشيخ مشاري راشد العفاسي',
    subnameAr: 'تلاوة ندية',
    subfolder: 'Alafasy_128kbps',
  },
  {
    id: 'muaiqly',
    nameAr: 'الشيخ ماهر المعيقلي',
    subnameAr: 'إمام المسجد الحرام',
    subfolder: 'Maher_AlMuaiqly_64kbps',
  },
];

class AudioPlayerService {
  private currentSound: Audio.Sound | null = null;
  private isPlaying = false;
  private activeVerseKey: string | null = null;

  async setupAudio(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (e) {
      console.warn('Audio initialization error:', e);
    }
  }

  getVerseAudioUrl(reciterId: string, surahId: number, verseNumber: number): string {
    const reciter = RECITERS_LIST.find((r) => r.id === reciterId) || RECITERS_LIST[0];
    const sStr = String(surahId).padStart(3, '0');
    const vStr = String(verseNumber).padStart(3, '0');
    return `https://everyayah.com/data/${reciter.subfolder}/${sStr}${vStr}.mp3`;
  }

  async playVerse(
    reciterId: string,
    surahId: number,
    verseNumber: number,
    onFinished?: () => void
  ): Promise<void> {
    await this.stop();
    await this.setupAudio();

    const url = this.getVerseAudioUrl(reciterId, surahId, verseNumber);
    this.activeVerseKey = `${surahId}:${verseNumber}`;

    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true },
        (status) => {
          if (status.isLoaded) {
            this.isPlaying = status.isPlaying;
            if (status.didJustFinish) {
              this.isPlaying = false;
              this.activeVerseKey = null;
              if (onFinished) onFinished();
            }
          }
        }
      );

      this.currentSound = sound;
      this.isPlaying = true;
    } catch (err) {
      console.warn('Playback error for verse:', err);
      this.isPlaying = false;
      this.activeVerseKey = null;
    }
  }

  async playAzan(muadhinId: string, onFinished?: () => void): Promise<void> {
    await this.stop();
    await this.setupAudio();

    const muadhin = MUADHIN_LIST.find((m) => m.id === muadhinId) || MUADHIN_LIST[0];

    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: muadhin.audioUrl },
        { shouldPlay: true },
        (status) => {
          if (status.isLoaded) {
            this.isPlaying = status.isPlaying;
            if (status.didJustFinish) {
              this.isPlaying = false;
              if (onFinished) onFinished();
            }
          }
        }
      );

      this.currentSound = sound;
      this.isPlaying = true;
    } catch (err) {
      console.warn('Azan playback error:', err);
      this.isPlaying = false;
    }
  }

  async pause(): Promise<void> {
    if (this.currentSound && this.isPlaying) {
      await this.currentSound.pauseAsync();
      this.isPlaying = false;
    }
  }

  async resume(): Promise<void> {
    if (this.currentSound && !this.isPlaying) {
      await this.currentSound.playAsync();
      this.isPlaying = true;
    }
  }

  async stop(): Promise<void> {
    if (this.currentSound) {
      try {
        await this.currentSound.stopAsync();
        await this.currentSound.unloadAsync();
      } catch {
        // sound might already be unloaded
      }
      this.currentSound = null;
      this.isPlaying = false;
      this.activeVerseKey = null;
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }

  getActiveVerseKey(): string | null {
    return this.activeVerseKey;
  }
}

export const audioPlayer = new AudioPlayerService();
