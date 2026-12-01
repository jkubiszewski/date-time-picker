import { InjectionToken, Provider } from '@angular/core';

export function defaultOptionsFactory() {
    return DefaultOptions.create();

}
export function multiYearOptionsFactory(options: Options) {
    return options.multiYear;
  }

/** The years a typed date may have, both ends included. */
export interface TypedYearRange {
    min: number;
    max: number;
}

export interface Options {
    multiYear: {
        yearsPerRow: number,
        yearRows: number
    };
    /** Default of the typedYearRange input of input[owlDateTime] */
    typedYearRange: TypedYearRange | null;
}
export class DefaultOptions {
    public static create(): Options {
        // Always return new instance
        return {
            multiYear: {
                yearRows: 7,
                yearsPerRow: 3
            },
            typedYearRange: null
        };
    }
}

export abstract class OptionsTokens {
    public static all = new InjectionToken<Options>('All options token');
    public static multiYear = new InjectionToken<Options['multiYear']>('Grid view options token');
}

export const optionsProviders: Provider[] = [
    {
        provide: OptionsTokens.all,
        useFactory: defaultOptionsFactory,
    },
    {
        provide: OptionsTokens.multiYear,
        useFactory: multiYearOptionsFactory,
        deps: [OptionsTokens.all],
    },
];
