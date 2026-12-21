// Cuentas y textos de los cursos de la academia (data/academia.js).

export const LESSON_TYPES = {
  video: { icon: "fas fa-play-circle", label: "Video" },
  lectura: { icon: "fas fa-file-alt", label: "Lectura" },
  actividad: { icon: "fas fa-tasks", label: "Actividad" },
  cuestionario: { icon: "fas fa-clipboard-check", label: "Cuestionario" },
};

export const courseLessons = (course) => course.modules.flatMap((module) => module.lessons);

const minutesOf = (lessons) => lessons.reduce((total, lesson) => total + lesson.minutes, 0);

// "3 h 50 min", "45 min", "2 h".
export const formatMinutes = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ") || "0 min";
};

export const courseStats = (course) => {
  const lessons = courseLessons(course);
  return {
    modules: course.modules.length,
    lessons: lessons.length,
    minutes: minutesOf(lessons),
    duration: formatMinutes(minutesOf(lessons)),
  };
};

export const moduleDuration = (module) => formatMinutes(minutesOf(module.lessons));

export const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
