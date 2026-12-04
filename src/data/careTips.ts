import type { TipFilter } from '../action.module'
import type { Tip } from '../components/TipCard'

type TipSeed = [title: string, description: string, extra: string]

type CareTipCategory = {
  id: TipFilter
  label: string
  cardLabel: string
  group: 'tamano' | 'raza'
  intro: string
  tips: TipSeed[]
}

const careIcons = [
  'pets',
  'restaurant',
  'directions_walk',
  'health_and_safety',
  'content_cut',
  'thermostat',
  'shield',
  'school',
]

export const careTipCategories: CareTipCategory[] = [
  {
    id: 'chico',
    label: 'Chico',
    cardLabel: 'Tamaño chico',
    group: 'tamano',
    intro:
      'Perros de hasta 10 kg: cuidado dental, temperatura, ejercicio suave y espacios seguros.',
    tips: [
      [
        'Porciones pequeñas',
        'Reparte su alimento en dos o tres comidas al día para mantener su energía estable.',
        'Pesa la ración y ajústala según su actividad; evita dejar el plato lleno todo el día.',
      ],
      [
        'Protección contra el frío',
        'Su cuerpo pequeño pierde calor rápido, sobre todo en la noche o con lluvia.',
        'Ofrece una cama abrigada y un suéter ligero si tiembla; nunca lo dejes mojado.',
      ],
      [
        'Paseos cortos y frecuentes',
        'Dos o tres paseos de 15 a 25 minutos suelen ser suficientes para un perro chico.',
        'Prefiere caminatas tranquilas y pausas para olfatear; evita exigirlo como a un perro grande.',
      ],
      [
        'Cuidado dental desde cachorro',
        'Los perros chicos tienen menos espacio entre los dientes y acumulan sarro con facilidad.',
        'Cepilla con pasta canina dos o tres veces por semana y pide revisión dental anual.',
      ],
      [
        'Arnés en lugar de collar',
        'El collar puede presionar su tráquea cuando tira o se emociona.',
        'Usa un arnés acolchado y ajustado sin apretar; revisa que quepan dos dedos.',
      ],
      [
        'Control de peso',
        'Un kilo de más pesa mucho en un cuerpo pequeño y complica rodillas y espalda.',
        'Revisa que se le sientan las costillas sin presionar y consulta antes de cambiar su dieta.',
      ],
      [
        'Espacios seguros',
        'Necesita rincones bajos, camas pequeñas y un lugar donde no lo pisen.',
        'Bloquea escaleras y muebles altos si aún es cachorro o tiende a saltar.',
      ],
      [
        'Socialización temprana',
        'Acostúmbralo a personas, niños, sonidos y otros perros con calma y refuerzo positivo.',
        'No fuerces interacciones; deja que se acerque y premia cada muestra de calma.',
      ],
      [
        'Juguetes a su medida',
        'Los juguetes grandes pueden ser incómodos y los muy pequeños son un riesgo de asfixia.',
        'Elige juguetes firmes, sin piezas sueltas, y supervisa siempre el juego.',
      ],
      [
        'Ojos y oídos limpios',
        'Las razas chicas suelen lagrimear y acumular cerumen en pliegues y orejas.',
        'Limpia con gasa y solución específica; evita hisopos dentro del oído.',
      ],
      [
        'Veterinario de confianza',
        'Un chequeo anual ayuda a detectar problemas dentales, de rodilla o de piel a tiempo.',
        'Lleva su cartilla y anota cualquier cambio de apetito, sed o energía.',
      ],
      [
        'Entrenamiento breve',
        'Su capacidad de atención es corta; sesiones de cinco minutos funcionan mejor.',
        'Usa premios pequeños y termina siempre con una actividad que le guste.',
      ],
      [
        'Identificación y microchip',
        'Una placa legible y un microchip actualizado son su mejor regreso a casa.',
        'Verifica que el teléfono de la placa esté vigente y que el microchip esté registrado a tu nombre.',
      ],
      [
        'Cuida sus saltos',
        'Saltar del sofá o de la cama puede lesionar sus rodillas con el tiempo.',
        'Coloca rampas o escalones suaves y evita que brinque desde alturas.',
      ],
      [
        'Calor y golpe de calor',
        'Los perros chicos se acaloran rápido y no siempre muestran señales claras.',
        'Pasea en horas frescas, lleva agua y nunca lo dejes dentro de un auto.',
      ],
    ],
  },
  {
    id: 'mediano',
    label: 'Mediano',
    cardLabel: 'Tamaño mediano',
    group: 'tamano',
    intro:
      'Perros de 10 a 25 kg: equilibrio entre ejercicio, peso, articulaciones y rutinas estables.',
    tips: [
      [
        'Ración según actividad',
        'Un perro mediano activo necesita más comida que uno sedentario; ajusta la porción.',
        'Pesa su alimento y revisa su condición corporal cada mes.',
      ],
      [
        'Paseos de 30 a 60 minutos',
        'La mayoría necesita entre 30 y 60 minutos de actividad diaria, repartidos en dos paseos.',
        'Combina caminata, olfateo y juego; evita rutinas intensas todos los días.',
      ],
      [
        'Control de peso',
        'El sobrepeso es más fácil de prevenir que de corregir y protege sus articulaciones.',
        'Reduce premios y aumenta el juego; consulta al veterinario antes de una dieta estricta.',
      ],
      [
        'Articulaciones sanas',
        'Correr y saltar en exceso puede desgastar rodillas y caderas.',
        'Alterna días de más actividad con paseos suaves y observa si cojea.',
      ],
      [
        'Cepillado según pelaje',
        'El cepillado frecuente evita nudos y permite revisar su piel.',
        'Usa la carda adecuada y revisa orejas, patas y axilas después del paseo.',
      ],
      [
        'Oídos limpios',
        'Las orejas caídas o húmedas favorecen infecciones.',
        'Sécalas bien después del baño o la lluvia y consulta si hay mal olor.',
      ],
      [
        'Salud dental',
        'El sarro puede provocar mal aliento y problemas más serios.',
        'Cepilla varias veces por semana y ofrece juguetes dentales adecuados.',
      ],
      [
        'Entrenamiento básico',
        'Enseñar sentado, quieto y llamada facilita el paseo y la convivencia.',
        'Practica en sesiones cortas antes de las comidas y premia la respuesta rápida.',
      ],
      [
        'Socialización continua',
        'Aunque ya sea adulto, sigue exponiéndolo a personas, perros y lugares nuevos.',
        'Mantén encuentros tranquilos y no lo lleves a situaciones que lo abrumen.',
      ],
      [
        'Juegos mentales',
        'Un perro mediano necesita gastar energía física y mental.',
        'Usa juegos de olfato, juguetes rellenables y escondites con premios.',
      ],
      [
        'Paseo seguro',
        'Un tirón fuerte puede lastimar su cuello y tu brazo.',
        'Usa arnés o collar ancho, correa firme y enséñale a caminar sin jalar.',
      ],
      [
        'Hidratación',
        'El agua debe estar limpia y disponible después de cada paseo.',
        'Lleva botella en días calurosos y evita que beba demasiado de golpe.',
      ],
      [
        'Golpe de calor',
        'El asfalto caliente lastima sus patas y el calor puede subir rápido.',
        'Pasea en sombra, prueba la temperatura del suelo con la mano y ofrece descansos.',
      ],
      [
        'Chequeo veterinario',
        'Una revisión anual detecta problemas antes de que sean dolorosos.',
        'Habla de vacunas, desparasitación y salud dental en cada visita.',
      ],
      [
        'Rutina y descanso',
        'Los horarios estables reducen ansiedad y facilitan el entrenamiento.',
        'Respeta sus horas de sueño y no interrumpas sus descansos.',
      ],
    ],
  },
  {
    id: 'grande',
    label: 'Grande',
    cardLabel: 'Tamaño grande',
    group: 'tamano',
    intro:
      'Perros de más de 25 kg: articulaciones, control del peso, paseos firmes y prevención.',
    tips: [
      [
        'Alimentación para su tamaño',
        'Un perro grande necesita una ración medida y un alimento adecuado a su etapa.',
        'Evita mezclar comida casera sin orientación y ajusta la porción a su actividad.',
      ],
      [
        'Control de peso',
        'El sobrepeso castiga caderas, rodillas y corazón.',
        'Mantén una cintura visible y pesa a tu perro cada mes.',
      ],
      [
        'Ejercicio dosificado',
        'Necesita actividad diaria, pero los excesos también desgastan articulaciones.',
        'Combina paseos largos con días suaves y evita correr en superficies duras.',
      ],
      [
        'Articulaciones y displasia',
        'Las razas grandes pueden desarrollar displasia de cadera o codo.',
        'Observa cojeras, rigidez al levantarse y consulta si hay cambios.',
      ],
      [
        'Prevención de torsión gástrica',
        'Comer muy rápido y hacer ejercicio inmediatamente después aumenta el riesgo.',
        'Divide la comida, usa platos lentos y espera una hora antes de jugar.',
      ],
      [
        'Paseo con correa firme',
        'Su fuerza puede sorprenderte si ve otro perro o un gato.',
        'Usa correa resistente y enséñale a caminar junto a ti antes de soltarlo.',
      ],
      [
        'Entrenamiento de obediencia',
        'Las órdenes básicas son una herramienta de seguridad por su tamaño.',
        'Practica llamada, sentado y quieto en lugares tranquilos y con distracciones.',
      ],
      [
        'Socialización',
        'Un perro grande asusta con facilidad si no está acostumbrado a personas y perros.',
        'Socializa desde cachorro y premia la calma en lugares concurridos.',
      ],
      [
        'Cepillado y muda',
        'Su pelaje puede soltar mucho pelo y acumular suciedad.',
        'Cepilla dos o tres veces por semana y revisa pliegues y patas.',
      ],
      [
        'Salud dental',
        'Los dientes grandes también acumulan sarro y dolor.',
        'Cepilla varias veces por semana y ofrece mordedores adecuados.',
      ],
      [
        'Espacio y descanso',
        'Necesita una cama firme y un lugar amplio para estirarse.',
        'Evita que duerma en superficies duras y respeta su espacio.',
      ],
      [
        'Hidratación',
        'Un perro grande bebe más y se deshidrata rápido con calor.',
        'Lleva agua a los paseos largos y cambia el agua del plato a diario.',
      ],
      [
        'Calor',
        'El peso y el pelaje hacen que el calor le afecte más.',
        'Pasea temprano, busca sombra y nunca lo dejes en un auto.',
      ],
      [
        'Chequeo veterinario',
        'Las revisiones anuales ayudan a controlar peso, articulaciones y corazón.',
        'Pregunta por pruebas según su raza y etapa de vida.',
      ],
      [
        'Rutina y descanso',
        'La constancia en horarios y paseos reduce ansiedad.',
        'Reserva días de descanso y no cambies su rutina de golpe.',
      ],
    ],
  },
  {
    id: 'chihuahua',
    label: 'Chihuahua',
    cardLabel: 'Raza: Chihuahua',
    group: 'raza',
    intro:
      'Un perro pequeño, alerta y sensible al frío que agradece rutinas suaves y cuidados dentales.',
    tips: [
      [
        'Dientes pequeños, gran cuidado',
        'Su boca pequeña acumula sarro y a veces conserva dientes de leche.',
        'Cepilla a diario o cada dos días y pide una revisión dental anual.',
      ],
      [
        'Vigila sus niveles de azúcar',
        'Los cachorros y perros muy pequeños pueden tener bajones de glucosa.',
        'Ofrece comidas frecuentes, no lo dejes muchas horas sin comer y consulta si se muestra débil.',
      ],
      [
        'Protección contra el frío',
        'Tiembla con facilidad porque tiene poca grasa corporal.',
        'Abrígalo en clima frío y evita paseos largos con lluvia o viento.',
      ],
      [
        'Socialización sin sobreprotección',
        'Si lo cargas todo el tiempo, puede volverse inseguro o reactivo.',
        'Permítele explorar con calma y premia cuando se muestre tranquilo con otras personas.',
      ],
      [
        'Cuidado de la mollera',
        'Algunos cachorros tienen una zona blanda en el cráneo que se cierra con el tiempo.',
        'Evita golpes en la cabeza y consulta al veterinario si notas hundimiento o inflamación.',
      ],
      [
        'Rodillas protegidas',
        'La luxación de rótula es frecuente en razas pequeñas.',
        'Evita saltos altos y usa rampas; consulta si cojea o salta en tres patas.',
      ],
      [
        'Peso bajo control',
        'El sobrepeso agrava problemas de rodilla y columna.',
        'Mide su ración y reduce premios si su cintura desaparece.',
      ],
      [
        'Arnés suave',
        'Su tráquea es delicada y un collar puede lastimarla.',
        'Elige un arnés en H o acolchado y revísalo cada semana.',
      ],
      [
        'Ojos atentos',
        'Puede lagrimear o desarrollar úlceras por roces o polvo.',
        'Limpia con gasa húmeda y acude al veterinario si ves enrojecimiento o secreción.',
      ],
      [
        'Oídos limpios',
        'Sus orejas erguidas acumulan cerumen y suciedad.',
        'Revisa una vez por semana y limpia solo la parte visible.',
      ],
      [
        'Ejercicio corto',
        'Con 20 a 30 minutos diarios suele tener suficiente.',
        'Divide el paseo en dos salidas y evita el cansancio extremo.',
      ],
      [
        'Ladridos y ansiedad',
        'Es un perro alerta que puede ladrar por aburrimiento o miedo.',
        'Enséñale a quedarse en silencio con refuerzo positivo y ofrece juegos mentales.',
      ],
      [
        'Convivencia con niños',
        'Su tamaño lo hace vulnerable a caídas o abrazos fuertes.',
        'Enseña a los niños a sentarse para acariciarlo y supervisa siempre.',
      ],
      [
        'Veterinario preventivo',
        'Las revisiones ayudan a detectar problemas dentales y de rodilla.',
        'Lleva su cartilla y pregunta por salud dental en cada visita.',
      ],
      [
        'Acompaña su vejez',
        'Con la edad puede perder vista, oído y masa muscular.',
        'Adapta paseos, coloca rampas y mantén sus controles más seguidos.',
      ],
    ],
  },
  {
    id: 'poodle',
    label: 'Poodle',
    cardLabel: 'Raza: Poodle',
    group: 'raza',
    intro:
      'Inteligente y activo: su pelaje rizado, sus oídos y su mente necesitan atención constante.',
    tips: [
      [
        'Cepillado frecuente',
        'Su pelo rizado forma nudos con facilidad, sobre todo en axilas y orejas.',
        'Cepilla de dos a tres veces por semana con peine de púas y desenredante.',
      ],
      [
        'Baño con secado completo',
        'La humedad dentro del manto favorece hongos y olores.',
        'Sécalo bien, especialmente en patas y orejas, y usa shampoo canino.',
      ],
      [
        'Corte profesional',
        'El pelo crece sin parar y puede taparle los ojos.',
        'Agenda cortes regulares y pide que respeten su piel y almohadillas.',
      ],
      [
        'Oídos delicados',
        'El pelo interno y las orejas caídas favorecen infecciones.',
        'Revisa y limpia la parte externa; pide al veterinario que revise el conducto.',
      ],
      [
        'Salud dental',
        'Es propenso a sarro y enfermedad periodontal.',
        'Cepilla varias veces por semana y ofrece juguetes dentales.',
      ],
      [
        'Ojos sin lagrimeo',
        'El pelo largo puede rozar los ojos y causar irritación.',
        'Mantén el pelo corto alrededor de los ojos y limpia con gasa.',
      ],
      [
        'Alimentación y piel',
        'Algunos poodles tienen piel sensible o alergias alimentarias.',
        'Si notas picor o caída de pelo, consulta antes de cambiar la dieta.',
      ],
      [
        'Ejercicio diario',
        'Es activo y disfruta caminar, correr y jugar.',
        'Ofrece 30 a 60 minutos diarios según su tamaño y edad.',
      ],
      [
        'Juegos mentales',
        'Su inteligencia necesita retos para no aburrirse.',
        'Usa juguetes interactivos y enséñale trucos nuevos.',
      ],
      [
        'Ansiedad por separación',
        'Es muy sociable y puede apegarse demasiado a su familia.',
        'Practica ausencias cortas y deja juguetes para entretenerse.',
      ],
      [
        'Socialización',
        'Acostúmbralo a personas, perros y sonidos desde cachorro.',
        'Premia la calma y evita forzar contactos.',
      ],
      [
        'Paseo con arnés',
        'Su cuello y tráquea son sensibles; el arnés reparte mejor la presión.',
        'Ajusta el arnés y revisa que no le roce las axilas.',
      ],
      [
        'Peso saludable',
        'El pelo abundante puede ocultar sobrepeso.',
        'Palpa sus costillas y pesa a tu perro cada mes.',
      ],
      [
        'Veterinario al día',
        'Las revisiones ayudan a controlar piel, oídos y dientes.',
        'Mantén vacunas y desparasitación actualizadas.',
      ],
      [
        'Vejez activa',
        'Puede mantener energía, pero necesita paseos más suaves.',
        'Adapta el ejercicio y revisa sus articulaciones.',
      ],
    ],
  },
  {
    id: 'labrador',
    label: 'Labrador Retriever',
    cardLabel: 'Raza: Labrador Retriever',
    group: 'raza',
    intro:
      'Sociable y glotón: necesita ejercicio, raciones medidas y cuidado de cadera, oídos y peso.',
    tips: [
      [
        'Control del peso',
        'Es glotón y aprende a pedir comida con facilidad.',
        'Mide la ración y usa parte del alimento como premio.',
      ],
      [
        'Ejercicio diario',
        'Necesita gastar energía física y mental.',
        'Combina paseos, juego y natación si es posible.',
      ],
      [
        'Natación y articulaciones',
        'El agua es un ejercicio suave para sus articulaciones.',
        'Sécalo bien después del agua y evita corrientes fuertes.',
      ],
      [
        'Cadera y codos',
        'Es propenso a displasia.',
        'Evita ejercicio intenso en cachorros y observa si cojea.',
      ],
      [
        'Oídos',
        'Sus orejas caídas retienen humedad.',
        'Sécalas después del baño y revisa semanalmente.',
      ],
      [
        'Alimentación medida',
        'Su apetito puede llevarlo a comer de más.',
        'Divide la comida en dos raciones y evita sobras.',
      ],
      [
        'Entrenamiento',
        'Es inteligente y responde bien al refuerzo positivo.',
        'Practica obediencia y control de impulso.',
      ],
      [
        'Masticación',
        'Necesita morder para gastar energía.',
        'Ofrece juguetes resistentes y supervisa.',
      ],
      [
        'Cepillado',
        'Su pelo suelta mucho.',
        'Cepilla dos o tres veces por semana.',
      ],
      [
        'Salud dental',
        'El sarro puede acumularse.',
        'Cepilla y ofrece mordedores.',
      ],
      [
        'Calor',
        'Puede acalorarse y fatigarse.',
        'Pasea en horas frescas y lleva agua.',
      ],
      [
        'Socialización',
        'Es sociable y necesita convivir.',
        'Premia la calma con personas y perros.',
      ],
      [
        'Estimulación mental',
        'El aburrimiento puede llevarlo a morder.',
        'Usa juegos de olfato y juguetes interactivos.',
      ],
      [
        'Crecimiento',
        'Los cachorros necesitan alimento adecuado a su crecimiento.',
        'Consulta la ración según su edad y peso.',
      ],
      [
        'Veterinario',
        'Las revisiones controlan peso y articulaciones.',
        'Mantén vacunas al día.',
      ],
    ],
  },
  {
    id: 'golden',
    label: 'Golden Retriever',
    cardLabel: 'Raza: Golden Retriever',
    group: 'raza',
    intro:
      'Cariñoso y activo: su pelo, sus orejas y sus articulaciones requieren cuidados constantes.',
    tips: [
      [
        'Cepillado',
        'Su pelo largo suelta mucho y forma nudos.',
        'Cepilla dos o tres veces por semana.',
      ],
      [
        'Baño y secado',
        'El pelo húmedo puede favorecer hongos.',
        'Sécalo bien después del baño.',
      ],
      [
        'Oídos',
        'Las orejas caídas necesitan revisión.',
        'Sécalas después del agua.',
      ],
      [
        'Salud dental',
        'El sarro puede acumularse.',
        'Cepilla y ofrece mordedores.',
      ],
      [
        'Peso',
        'Tiende a subir de peso si no se ejercita.',
        'Mide la ración.',
      ],
      [
        'Ejercicio',
        'Necesita actividad diaria.',
        'Combina paseos y juego.',
      ],
      [
        'Articulaciones',
        'Puede tener displasia.',
        'Evita saltos altos y observa si cojea.',
      ],
      [
        'Piel y alergias',
        'Puede tener piel sensible.',
        'Consulta si hay picor o enrojecimiento.',
      ],
      [
        'Revisión de bultos',
        'Es importante revisar su piel con regularidad.',
        'Acude al veterinario si aparece un bulto nuevo.',
      ],
      [
        'Crecimiento',
        'El cachorro necesita una dieta adecuada.',
        'Consulta la ración según su edad.',
      ],
      [
        'Entrenamiento',
        'Es sociable y aprende con premios.',
        'Practica órdenes básicas.',
      ],
      [
        'Socialización',
        'Necesita convivir con personas y perros.',
        'Premia la calma.',
      ],
      [
        'Calor',
        'Su pelaje puede dar calor.',
        'Pasea en horas frescas.',
      ],
      [
        'Pelo en verano',
        'Evita raparlo al ras; el pelo protege la piel.',
        'Mantén cepillado y sombra.',
      ],
      [
        'Veterinario',
        'Revisiones anuales y control de peso.',
        'Mantén vacunas al día.',
      ],
    ],
  },
  {
    id: 'bulldog_frances',
    label: 'Bulldog Francés',
    cardLabel: 'Raza: Bulldog Francés',
    group: 'raza',
    intro:
      'Juguetón y casero: su cara chata, su piel y su respiración necesitan cuidados especiales.',
    tips: [
      [
        'Respiración con cuidado',
        'Su cara chata puede dificultar respirar, especialmente con esfuerzo.',
        'Evita ejercicios intensos y consulta si ronca mucho o se cansa rápido.',
      ],
      [
        'El calor es su enemigo',
        'No regula bien la temperatura y puede sufrir golpe de calor.',
        'Pasea en horas frescas, lleva agua y nunca lo dejes en un auto.',
      ],
      [
        'Ejercicio moderado',
        'Prefiere juegos cortos y paseos tranquilos.',
        'Divide la actividad en varias salidas y evita correr bajo el sol.',
      ],
      [
        'Arnés en lugar de collar',
        'Su cuello corto y su respiración sensible necesitan un arnés.',
        'Elige un arnés que no presione la garganta y ajústalo bien.',
      ],
      [
        'Peso controlado',
        'El sobrepeso empeora su respiración y sus articulaciones.',
        'Mide su comida y reduce premios si aumenta de peso.',
      ],
      [
        'Pliegues limpios',
        'Los pliegues de la cara acumulan humedad y bacterias.',
        'Límpialos con gasa y sécalos bien; consulta si hay enrojecimiento.',
      ],
      [
        'Ojos protegidos',
        'Sus ojos saltones pueden irritarse o lastimarse con facilidad.',
        'Evita arbustos y revisa sus ojos después del paseo.',
      ],
      [
        'Oídos',
        'Las orejas caídas necesitan revisión frecuente.',
        'Limpia la parte externa y sécalas después del baño.',
      ],
      [
        'Salud dental',
        'Su boca corta puede apiñar los dientes.',
        'Cepilla con frecuencia y ofrece mordedores adecuados.',
      ],
      [
        'Alimentación digestiva',
        'Es propenso a gases y digestiones lentas.',
        'Ofrece comidas pequeñas y evita cambios bruscos de alimento.',
      ],
      [
        'Entrenamiento positivo',
        'Es sensible al castigo y aprende mejor con premios.',
        'Usa sesiones cortas y refuerza la calma.',
      ],
      [
        'Socialización',
        'Acostúmbralo a personas y perros sin forzar.',
        'Observa su respiración y termina el juego si se agita.',
      ],
      [
        'Veterinario especializado',
        'Su respiración y anatomía requieren revisiones cuidadosas.',
        'Consulta antes de anestesias o procedimientos y mantén sus vacunas al día.',
      ],
      [
        'Baño y piel',
        'El baño frecuente puede resecar su piel.',
        'Báñalo solo cuando sea necesario y usa productos suaves.',
      ],
      [
        'Descanso',
        'Necesita dormir mucho y tener un lugar fresco.',
        'Respeta sus siestas y evita despertarlo con sobresaltos.',
      ],
    ],
  },
  {
    id: 'bulldog_ingles',
    label: 'Bulldog Inglés',
    cardLabel: 'Raza: Bulldog Inglés',
    group: 'raza',
    intro:
      'Tranquilo y robusto: respiración, pliegues, peso y articulaciones son sus puntos clave.',
    tips: [
      [
        'Respiración',
        'Su hocico corto puede dificultar el paso del aire.',
        'Evita esfuerzos intensos y consulta si tiene silbidos o ahogos.',
      ],
      [
        'Calor',
        'Es muy sensible al calor y puede colapsar.',
        'Pasea temprano, ofrece sombra y agua, y nunca lo dejes en un auto.',
      ],
      [
        'Peso',
        'El sobrepeso agrava su respiración y articulaciones.',
        'Mide la ración y evita premios calóricos.',
      ],
      [
        'Ejercicio suave',
        'Paseos cortos y juegos tranquilos son mejores que carreras.',
        'Divide la actividad y descansa si se agita.',
      ],
      [
        'Pliegues faciales',
        'La humedad en los pliegues favorece infecciones.',
        'Limpia y seca los pliegues a diario.',
      ],
      [
        'Ojos',
        'Puede tener ojos llorosos o irritados.',
        'Limpia con gasa y consulta si hay secreción verde o dolor.',
      ],
      [
        'Oídos',
        'Las orejas caídas acumulan cerumen.',
        'Revisa semanalmente y seca después del baño.',
      ],
      [
        'Salud dental',
        'Los dientes apiñados acumulan sarro.',
        'Cepilla varias veces por semana.',
      ],
      [
        'Alimentación',
        'Digiere mejor comidas pequeñas y frecuentes.',
        'Evita cambios bruscos y consulta si hay gases excesivos.',
      ],
      [
        'Digestión',
        'Los gases y el estreñimiento son comunes.',
        'Mantén una dieta estable y paseos suaves después de comer.',
      ],
      [
        'Arnés',
        'El collar presiona su cuello corto.',
        'Usa arnés acolchado y revisa que no le apriete.',
      ],
      [
        'Entrenamiento',
        'Es tranquilo y responde al refuerzo positivo.',
        'Practica órdenes básicas en sesiones cortas.',
      ],
      [
        'Socialización',
        'Acostúmbralo a personas y perros con calma.',
        'Evita lugares ruidosos y respeta su ritmo.',
      ],
      [
        'Veterinario',
        'Necesita revisiones por su respiración y piel.',
        'Consulta antes de anestesias y mantén vacunas al día.',
      ],
      [
        'Articulaciones',
        'Su peso y estructura pueden cargar rodillas y caderas.',
        'Evita saltos altos y consulta si cojea.',
      ],
    ],
  },
  {
    id: 'pastor_aleman',
    label: 'Pastor Alemán',
    cardLabel: 'Raza: Pastor Alemán',
    group: 'raza',
    intro:
      'Inteligente y activo: necesita ejercicio, retos mentales y cuidado de caderas y pelaje.',
    tips: [
      [
        'Cadera y codos',
        'Es propenso a displasia de cadera y codo.',
        'Observa cojeras y evita ejercicio intenso en cachorros.',
      ],
      [
        'Ejercicio diario',
        'Necesita actividad física y mental.',
        'Combina paseos largos con juegos y entrenamiento.',
      ],
      [
        'Entrenamiento',
        'Es inteligente y aprende rápido con métodos positivos.',
        'Practica obediencia y control de impulso.',
      ],
      [
        'Estimulación mental',
        'El aburrimiento puede volverlo destructivo.',
        'Usa juegos de olfato y retos nuevos.',
      ],
      [
        'Cepillado',
        'Su doble manto suelta pelo todo el año.',
        'Cepilla dos o tres veces por semana.',
      ],
      [
        'Muda de pelo',
        'En primavera y otoño suelta más pelo.',
        'Baña y cepilla con frecuencia en esas temporadas.',
      ],
      [
        'Oídos',
        'Sus orejas erguidas necesitan revisión.',
        'Limpia la parte externa y consulta si hay mal olor.',
      ],
      [
        'Alimentación',
        'Necesita una dieta adecuada a su tamaño y actividad.',
        'Mide la ración y evita el sobrepeso.',
      ],
      [
        'Torsión gástrica',
        'Es un perro grande con riesgo de torsión.',
        'Divide la comida y evita ejercicio después de comer.',
      ],
      [
        'Peso',
        'El sobrepeso agrava las articulaciones.',
        'Revisa su condición corporal cada mes.',
      ],
      [
        'Socialización',
        'Necesita conocer personas, perros y lugares.',
        'Premia la calma y evita situaciones que lo asusten.',
      ],
      [
        'Salud dental',
        'Los dientes también necesitan cuidado.',
        'Cepilla y ofrece mordedores.',
      ],
      [
        'Calor',
        'Su pelaje lo protege del sol, pero no del golpe de calor.',
        'Pasea en horas frescas y lleva agua.',
      ],
      [
        'Veterinario',
        'Las revisiones controlan articulaciones y peso.',
        'Mantén vacunas y desparasitación al día.',
      ],
      [
        'Vejez',
        'Puede perder fuerza y movilidad.',
        'Adapta el ejercicio y revisa sus articulaciones.',
      ],
    ],
  },
  {
    id: 'beagle',
    label: 'Beagle',
    cardLabel: 'Raza: Beagle',
    group: 'raza',
    intro:
      'Nariz curiosa y energía constante: olfato, peso, orejas y escape son sus grandes temas.',
    tips: [
      [
        'Olfato y rastreo',
        'Su nariz manda; necesita olfatear para estar tranquilo.',
        'Esconde premios y permite paseos de olfateo.',
      ],
      [
        'Peso',
        'Es glotón y tiende a subir de peso.',
        'Mide la ración y evita comida a libre disposición.',
      ],
      [
        'Oídos',
        'Sus orejas largas acumulan suciedad.',
        'Revisa y limpia la parte externa semanalmente.',
      ],
      [
        'Aullidos',
        'Puede aullar por aburrimiento o soledad.',
        'Enséñale a quedarse solo de forma gradual.',
      ],
      [
        'Entrenamiento',
        'Es independiente y se distrae con olores.',
        'Usa premios y sesiones cortas.',
      ],
      [
        'Correa',
        'Su instinto de seguir un rastro puede hacerle tirar.',
        'Usa arnés y correa resistente.',
      ],
      [
        'Cerca segura',
        'Puede escapar si sigue un olor.',
        'Revisa cercas y no lo dejes suelto sin supervisión.',
      ],
      [
        'Alimentación',
        'Su estómago puede ser sensible a cambios.',
        'Haz transiciones de comida en varios días.',
      ],
      [
        'Salud dental',
        'El sarro puede acumularse.',
        'Cepilla y ofrece mordedores.',
      ],
      [
        'Ejercicio',
        'Necesita 45 a 60 minutos diarios.',
        'Combina paseos y juegos de olfato.',
      ],
      [
        'Cepillado',
        'Su pelo corto suelta pelo.',
        'Cepilla una vez por semana.',
      ],
      [
        'Ansiedad',
        'Puede ladrar o aullar si se queda solo.',
        'Deja juguetes y practica ausencias cortas.',
      ],
      [
        'Socialización',
        'Es sociable y disfruta la compañía.',
        'Premia la calma con otros perros.',
      ],
      [
        'Veterinario',
        'Revisa oídos, peso y dientes.',
        'Mantén vacunas al día.',
      ],
      [
        'Vejez',
        'Puede volverse más tranquilo y ganar peso.',
        'Ajusta la comida y los paseos.',
      ],
    ],
  },
  {
    id: 'shih_tzu',
    label: 'Shih Tzu',
    cardLabel: 'Raza: Shih Tzu',
    group: 'raza',
    intro:
      'Pequeño y de pelo largo: ojos, pliegues, pelaje y respiración piden atención diaria.',
    tips: [
      [
        'Cepillado diario',
        'Su pelo largo se enreda con facilidad.',
        'Cepilla a diario y usa desenredante.',
      ],
      [
        'Corte',
        'Necesita cortes regulares para evitar nudos.',
        'Agenda peluquería cada 4 a 6 semanas.',
      ],
      [
        'Ojos',
        'Sus ojos grandes y el pelo largo pueden irritarse.',
        'Mantén el pelo corto alrededor de los ojos.',
      ],
      [
        'Pliegues',
        'Su cara chata puede tener pliegues húmedos.',
        'Limpia y seca los pliegues.',
      ],
      [
        'Calor',
        'Su hocico corto lo hace sensible al calor.',
        'Pasea en horas frescas.',
      ],
      [
        'Salud dental',
        'Los dientes apiñados acumulan sarro.',
        'Cepilla con frecuencia.',
      ],
      [
        'Oídos',
        'Las orejas caídas necesitan limpieza.',
        'Revisa semanalmente.',
      ],
      [
        'Ejercicio suave',
        'Prefiere paseos cortos y tranquilos.',
        'Divide la actividad en dos salidas.',
      ],
      [
        'Arnés',
        'Su cuello es delicado.',
        'Usa arnés acolchado.',
      ],
      [
        'Alimentación',
        'Evita el sobrepeso y los cambios bruscos.',
        'Mide la ración.',
      ],
      [
        'Entrenamiento',
        'Aprende con paciencia y premios.',
        'Practica en sesiones cortas.',
      ],
      [
        'Lagrimeo',
        'Puede tener manchas por lagrimeo.',
        'Limpia con gasa y consulta si hay irritación.',
      ],
      [
        'Baño',
        'El baño frecuente puede resecar la piel.',
        'Usa shampoo suave y seca bien.',
      ],
      [
        'Veterinario',
        'Revisa ojos, oídos y dientes.',
        'Mantén vacunas al día.',
      ],
      [
        'Socialización',
        'Acostúmbralo a personas y perros.',
        'Premia la calma.',
      ],
    ],
  },
  {
    id: 'yorkshire',
    label: 'Yorkshire Terrier',
    cardLabel: 'Raza: Yorkshire Terrier',
    group: 'raza',
    intro:
      'Pequeño, despierto y de pelo fino: necesita dental, rodillas, tráquea y abrigo.',
    tips: [
      [
        'Cepillado',
        'Su pelo largo y fino se enreda.',
        'Cepilla a diario.',
      ],
      [
        'Corte',
        'Necesita cortes regulares.',
        'Agenda peluquería cada 4 a 6 semanas.',
      ],
      [
        'Salud dental',
        'Es propenso a sarro y enfermedad periodontal.',
        'Cepilla varias veces por semana.',
      ],
      [
        'Hipoglucemia',
        'Los cachorros pequeños pueden tener bajones de azúcar.',
        'Ofrece comidas frecuentes y consulta si se debilita.',
      ],
      [
        'Rodillas',
        'La luxación de rótula es frecuente.',
        'Evita saltos y usa rampas.',
      ],
      [
        'Tráquea',
        'Su cuello es delicado.',
        'Usa arnés en lugar de collar.',
      ],
      [
        'Ojos',
        'Puede lagrimear o irritarse.',
        'Limpia con gasa.',
      ],
      [
        'Oídos',
        'Revisa y limpia la parte externa.',
        'Seca después del baño.',
      ],
      [
        'Frío y calor',
        'Es sensible a temperaturas extremas.',
        'Abrígalo en frío y pasea en sombra.',
      ],
      [
        'Alimentación',
        'Evita el sobrepeso.',
        'Mide la ración.',
      ],
      [
        'Entrenamiento',
        'Es listo y activo.',
        'Usa refuerzo positivo.',
      ],
      [
        'Ejercicio',
        'Necesita paseos cortos.',
        'Divide la actividad.',
      ],
      [
        'Socialización',
        'Acostúmbralo a personas y perros.',
        'Premia la calma.',
      ],
      [
        'Veterinario',
        'Revisa dientes, rodillas y ojos.',
        'Mantén vacunas al día.',
      ],
      [
        'Vejez',
        'Puede perder vista y oído.',
        'Adapta paseos y controles.',
      ],
    ],
  },
]

export const careTipGroups = [
  {
    id: 'tamano',
    label: 'Por tamaño',
    categories: careTipCategories.filter(
      (category) => category.group === 'tamano',
    ),
  },
  {
    id: 'raza',
    label: 'Por raza',
    categories: careTipCategories.filter(
      (category) => category.group === 'raza',
    ),
  },
]

export const careTips: Tip[] = careTipCategories.flatMap((category) =>
  category.tips.map(([title, description, extra], index) => ({
    id: `${category.id}-${index + 1}`,
    title,
    categoryLabel: category.cardLabel,
    description,
    extra,
    icon: careIcons[index % careIcons.length],
    categories: [category.id],
  })),
)
