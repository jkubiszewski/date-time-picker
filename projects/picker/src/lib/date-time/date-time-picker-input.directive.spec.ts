/**
 * date-time-picker-input.directive.spec
 */

import { ChangeDetectionStrategy, Component, Provider, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { OwlDateTimeModule } from './date-time.module';
import { OwlNativeDateTimeModule } from './adapter/native-date-time.module';
import { DefaultOptions, OptionsTokens, TypedYearRange } from './options-provider';
import { dispatchFakeEvent } from '../../test-helpers';

describe('OwlDateTimeInputDirective', () => {
    function createComponent<C>(
        component: Type<C>,
        providers: Provider[] = []
    ): ComponentFixture<C> {
        TestBed.configureTestingModule({
            imports: [
                FormsModule,
                ReactiveFormsModule,
                OwlDateTimeModule,
                OwlNativeDateTimeModule
            ],
            providers,
            declarations: [component]
        }).compileComponents();

        const fixture = TestBed.createComponent(component);
        fixture.detectChanges();
        return fixture;
    }

    function typeText(fixture: ComponentFixture<any>, text: string): void {
        const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
        input.value = text;
        dispatchFakeEvent(input, 'input');
        fixture.detectChanges();
    }

    describe('typedYearRange', () => {
        const FOUR_DIGITS: TypedYearRange = { min: 1000, max: 9999 };

        it('should accept any parsed year without a range', () => {
            const fixture = createComponent(SingleInputComponent);
            const control = fixture.componentInstance.control;

            typeText(fixture, '1/1/12026');

            expect(control.value.getFullYear()).toBe(12026);
            expect(control.hasError('owlDateTimeParse')).toBe(false);
        });

        it('should pass null and set owlDateTimeParse for a year above the range', () => {
            const fixture = createComponent(SingleInputComponent);
            fixture.componentInstance.range = FOUR_DIGITS;
            fixture.detectChanges();
            const control = fixture.componentInstance.control;

            typeText(fixture, '1/1/12026');

            expect(control.value).toBeNull();
            expect(control.hasError('owlDateTimeParse')).toBe(true);
            expect(fixture.componentInstance.inputs.length).toBe(1);
            expect(fixture.componentInstance.inputs[0]).toBeNull();
        });

        it('should pass null and set owlDateTimeParse for a year below the range', () => {
            const fixture = createComponent(SingleInputComponent);
            fixture.componentInstance.range = FOUR_DIGITS;
            fixture.detectChanges();
            const control = fixture.componentInstance.control;

            typeText(fixture, '1/1/202');

            expect(control.value).toBeNull();
            expect(control.hasError('owlDateTimeParse')).toBe(true);
        });

        it('should accept the years at both ends of the range and keep other text formats', () => {
            const fixture = createComponent(SingleInputComponent);
            fixture.componentInstance.range = FOUR_DIGITS;
            fixture.detectChanges();
            const control = fixture.componentInstance.control;

            for (const [text, year] of [
                ['1/1/1000', 1000],
                ['12/31/9999', 9999],
                ['Jan 16 2024', 2024]
            ] as const) {
                typeText(fixture, text);
                expect(control.value?.getFullYear(), text).toBe(year);
                expect(control.valid, text).toBe(true);
            }
        });

        it('should take the range from the global option', () => {
            const options = DefaultOptions.create();
            options.typedYearRange = FOUR_DIGITS;
            const fixture = createComponent(SingleInputComponent, [
                { provide: OptionsTokens.all, useValue: options }
            ]);
            const control = fixture.componentInstance.control;

            typeText(fixture, '1/1/12026');

            expect(control.value).toBeNull();
            expect(control.hasError('owlDateTimeParse')).toBe(true);
        });

        it('should let the input override the global option with null', () => {
            const options = DefaultOptions.create();
            options.typedYearRange = FOUR_DIGITS;
            const fixture = createComponent(SingleInputComponent, [
                { provide: OptionsTokens.all, useValue: options }
            ]);
            fixture.componentInstance.range = null;
            fixture.detectChanges();
            const control = fixture.componentInstance.control;

            typeText(fixture, '1/1/12026');

            expect(control.value.getFullYear()).toBe(12026);
        });

        it('should check each end in range mode', () => {
            const fixture = createComponent(RangeInputComponent);
            const control = fixture.componentInstance.control;

            typeText(fixture, '11/1/2026 - 11/30/12026');

            expect(control.value[0].getFullYear()).toBe(2026);
            expect(control.value[1]).toBeNull();
            expect(control.hasError('owlDateTimeParse')).toBe(true);
        });
    });
});

@Component({
    template: `
        <input [formControl]="control" [owlDateTime]="d" [typedYearRange]="range"
               (dateTimeInput)="inputs.push($event.value)">
        <owl-date-time [pickerType]="'calendar'" #d></owl-date-time>
    `,
    standalone: false,
    changeDetection: ChangeDetectionStrategy.Eager
})
class SingleInputComponent {
    control = new UntypedFormControl(null);
    range: TypedYearRange | null | undefined = undefined;
    inputs: Date[] = [];
}

@Component({
    template: `
        <input [formControl]="control" [owlDateTime]="d" selectMode="range"
               [typedYearRange]="{ min: 1000, max: 9999 }">
        <owl-date-time [pickerType]="'calendar'" #d></owl-date-time>
    `,
    standalone: false,
    changeDetection: ChangeDetectionStrategy.Eager
})
class RangeInputComponent {
    control = new UntypedFormControl(null);
}
