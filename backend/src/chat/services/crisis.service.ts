import { Injectable } from '@nestjs/common';

@Injectable()
export class CrisisService {

    private readonly riskKeywords = [
        'suicidio',
        'matarme',
        'quitarme la vida',
        'hacerme daño',
        'morir',
        'autolesion',
        'autolesión',
        'pastillas para dormir',
        'ruleta rusa',
        'no quiero vivir',
        'no vale la pena vivir'
    ];

    checkMessage(text: string): boolean {
        const lowerText = text.toLowerCase();
        return this.riskKeywords.some(keyword =>
            lowerText.includes(keyword)
        );
    }

    getCrisisResponse() {
        return {
            isCrisis: true,
            message:
                "Detectamos que podrías estar pasando por un momento muy difícil. " +
                "No estás solo/a y hay personas que quieren ayudarte ahora mismo.",

            resources: [
                {
                    name: "Línea de Emergencias Nacional (Colombia)",
                    contact: "123",
                    description: "Policía, ambulancia, bomberos y atención inmediata."
                },
                {
                    name: "Línea 106 – Atención en Salud Mental",
                    contact: "106",
                    description: "Apoyo emocional y orientación psicológica gratuita."
                },
                {
                    name: "Cruz Roja Colombiana",
                    contact: "132",
                    description: "Atención médica y apoyo humanitario."
                },
                {
                    name: "Defensa Civil Colombiana",
                    contact: "144",
                    description: "Atención en situaciones de riesgo y emergencias."
                },
                {
                    name: "GAULA – Antiextorsión y Secuestro",
                    contact: "165",
                    description: "Apoyo en situaciones de amenaza o riesgo grave."
                }
            ],

            instruction:
                "Si sientes que corres peligro inmediato, llama al 123 ahora mismo. " +
                "Hablar con un profesional puede ayudarte a atravesar este momento."
        };
    }
}
