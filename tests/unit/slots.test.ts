import { describe, expect, it } from "vitest";
import {
  computeAvailableSlots,
  minutesToTimeString,
  timeStringToMinutes,
} from "@/lib/slots";

describe("Расчёт свободных слотов (computeAvailableSlots)", () => {
  it("корректно генерирует слоты с шагом 30 минут для свободного дня", () => {
    const slots = computeAvailableSlots({
      workStartMin: timeStringToMinutes("10:00"),
      workEndMin: timeStringToMinutes("13:00"),
      durationMin: 60,
      slotStepMin: 30,
      busyIntervals: [],
    });

    expect(slots).toEqual(["10:00", "10:30", "11:00", "11:30", "12:00"]);
  });

  it("исключает все пересечения с существующими записями и перерывами", () => {
    const slots = computeAvailableSlots({
      workStartMin: timeStringToMinutes("10:00"),
      workEndMin: timeStringToMinutes("15:00"),
      durationMin: 60,
      slotStepMin: 30,
      busyIntervals: [
        {
          startMin: timeStringToMinutes("11:00"),
          endMin: timeStringToMinutes("12:00"),
        },
        {
          startMin: timeStringToMinutes("13:00"),
          endMin: timeStringToMinutes("13:30"),
        },
      ],
    });

    // 10:00-11:00 ок; 10:30-11:30 и 11:00-12:00 и 11:30-12:30 пересекают 11:00-12:00;
    // 12:00-13:00 ок; 12:30-13:30 и 13:00-14:00 пересекают 13:00-13:30;
    // 13:30-14:30 и 14:00-15:00 ок
    expect(slots).toEqual(["10:00", "12:00", "13:30", "14:00"]);
  });

  it("учитывает минимальное время старта (minStartMin) для сегодняшнего дня", () => {
    const slots = computeAvailableSlots({
      workStartMin: timeStringToMinutes("10:00"),
      workEndMin: timeStringToMinutes("13:00"),
      durationMin: 60,
      slotStepMin: 30,
      busyIntervals: [],
      minStartMin: timeStringToMinutes("11:15"),
    });

    expect(slots).toEqual(["11:30", "12:00"]);
  });

  it("возвращает пустой массив при некорректных интервалах", () => {
    expect(
      computeAvailableSlots({
        workStartMin: 600,
        workEndMin: 600,
        durationMin: 60,
        slotStepMin: 30,
        busyIntervals: [],
      }),
    ).toEqual([]);
  });

  it("корректно конвертирует минуты в строку времени", () => {
    expect(minutesToTimeString(9 * 60 + 5)).toBe("09:05");
    expect(minutesToTimeString(21 * 60 + 30)).toBe("21:30");
  });
});
