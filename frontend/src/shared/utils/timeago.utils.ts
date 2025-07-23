import { differenceInCalendarDays, format, getISOWeek, isSameDay, subDays } from 'date-fns';

export class TimeAgo {
  private static ALBANIAN_MONTHS = [
    'Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor',
    'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'
  ];

  private static ALBANIAN_DAYS = [
    'E diel', 'E hënë', 'E martë', 'E mërkurë', 'E enjte', 'E premte', 'E shtunë'
  ];

  static transform(value: string | number | Date): string {
    if (!value) {
      return '';
    }
    const date = typeof value === 'string' ? new Date(value) : value;
    return this.timeDifference(new Date(), new Date(date));
  }

  static chatMessageTransform(value: string | number | Date): string {
  if (!value) {
    return '';
  }
  const date = typeof value === 'string' || typeof value === 'number' ? new Date(value) : value;
  const yesterday = subDays(new Date(), 1);
  if (isSameDay(date, new Date())) {
    return 'Sot';
  } else if (isSameDay(date, yesterday)) {
    return 'Dje';
  } else if (getISOWeek(new Date()) === getISOWeek(date) || getISOWeek(new Date()) - getISOWeek(date) === 1) {
    return this.ALBANIAN_DAYS[date.getDay()];
  } else {
    return format(date, 'd MMMM, yyyy').replace(/[a-zA-Z]+/, month => {
      return this.ALBANIAN_MONTHS[date.getMonth()];
    });
  }
}

  static formatDateToMonthAndYear(value: string): string {
    if (!value) {
      return '';
    }
    const date: Date = new Date(value);
    const month = this.ALBANIAN_MONTHS[date.getMonth()];
    const year = date.getFullYear();
    return `${month}, ${year}`;
  }

  static dayMonthYear(value: string): string {
    if (!value) return '';
    
    try {
      const date = new Date(value);
      const day = date.getDate();
      const month = this.ALBANIAN_MONTHS[date.getMonth()];
      const year = date.getFullYear();
      
      return `${day} ${month}, ${year}`;
    } catch (error) {
      console.error('Gabim në formatimin e datës:', error);
      return '';
    }
  }

  static formatAlbanianDate(date: Date, includeTime = false): string {
    const day = date.getDate();
    const month = this.ALBANIAN_MONTHS[date.getMonth()];
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return includeTime 
      ? `${day} ${month} ${year}, ${hours}:${minutes}`
      : `${day} ${month} ${year}`;
  }

  static dayWithTime(value: string): string {
    return this.formatAlbanianDate(new Date(value), true);
  }

  static timeFormat(value: string): string {
    const date: Date = new Date(value);
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const period = hours >= 12 ? 'm.d.' : 'p.d.';
    const formattedHours = hours % 12 || 12;
    return `${formattedHours}:${minutes} ${period}`;
  }

  static compareDates(date1: string, date2: string): number {
    const firstDate: Date = new Date(date1);
    const secondDate: Date = new Date(date2);
    if (firstDate > secondDate) {
      return -1;
    } else if (firstDate < secondDate) {
      return 1;
    } else {
      return 0;
    }
  }

  static dateInDays(date: string): string {
    let result = '';
    const difference: number = differenceInCalendarDays(new Date(), new Date(date));
    const months: number = Math.floor(difference / 30);
    
    if (months <= 0) {
      const weeks: number = Math.floor(difference / 7);
      if (weeks >= 1) {
        result = weeks === 1 ? '1 javë' : `${weeks} javë`;
      } else {
        result = difference === 1 ? '1 ditë' : `${difference} ditë`;
      }
    } else {
      result = months === 1 ? '1 muaj' : `${months} muaj`;
    }
    return result + ' më parë';
  }

  static timeDifference(current: number | Date, date: number | Date): string {
    const msPerMinute = 60 * 1000;
    const msPerHour = msPerMinute * 60;
    const msPerDay = msPerHour * 24;
    const msPerMonth = msPerDay * 30;
    const elapsed = current.valueOf() - date.valueOf();

    if (format(current, 'yyyy') === format(date, 'yyyy')) {
      if (elapsed < msPerMinute) {
        return this.secondsAgo(elapsed);
      } else if (elapsed < msPerHour) {
        return this.minutesAgo(elapsed, msPerMinute);
      } else if (elapsed < msPerDay) {
        return this.hoursAgo(elapsed, msPerHour);
      } else if (elapsed < msPerMonth) {
        return this.monthsAgo(date, elapsed, msPerDay);
      } else {
        return this.formatAlbanianDate(new Date(date));
      }
    } else {
      return this.formatAlbanianDate(new Date(date));
    }
  }

  static secondsAgo(elapsed: number): string {
    const seconds = Math.round(elapsed / 1000);
    if (seconds <= 1) {
      return '1 sekondë më parë';
    } else {
      return `${seconds} sekonda më parë`;
    }
  }

  static minutesAgo(elapsed: number, msPerMinute: number): string {
    const minutes = Math.round(elapsed / msPerMinute);
    if (minutes <= 1) {
      return '1 minutë më parë';
    } else {
      return `${minutes} minuta më parë`;
    }
  }

  static hoursAgo(elapsed: number, msPerHour: number): string {
    const hours = Math.round(elapsed / msPerHour);
    if (hours <= 1) {
      return '1 orë më parë';
    } else {
      return `${hours} orë më parë`;
    }
  }

  static monthsAgo(date: number | Date, elapsed: number, msPerDay: number): string {
    const days = Math.round(elapsed / msPerDay);
    if (days <= 1) {
      return '1 ditë më parë';
    } else if (days <= 7) {
      return this.ALBANIAN_DAYS[new Date(date).getDay()];
    } else {
      return this.formatAlbanianDate(new Date(date));
    }
  }
  
  static format(dateString: string, lang: string, translations: any): string {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);
    const months = Math.round(days / 30); 
    const years = Math.round(days / 365);

    if (seconds < 45) {
      return `pak sekonda më parë`;
    } else if (seconds < 90) {
      return `1 minutë më parë`;
    } else if (minutes < 45) {
      return `${minutes} minuta më parë`;
    } else if (minutes < 90) {
      return `1 orë më parë`;
    } else if (hours < 24) {
      return `${hours} orë më parë`;
    } else if (hours < 42) {
      return `1 ditë më parë`;
    } else if (days < 30) {
      return `${days} ditë më parë`;
    } else if (days < 45) {
      return `1 muaj më parë`;
    } else if (days < 365) {
      return `${months} muaj më parë`;
    } else if (years < 1.5) {
      return `1 vit më parë`;
    } else {
      return `${years} vjet më parë`;
    }
  }
}