/*
 * MIT License
 *
 * Copyright (c) 2024 ExtremeJS
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 */

/**
 * The native `Object` constructor.
 * @group Object
 * @example
 * OBJECT_CONSTRUCTOR.keys({ a: 1 }); // => ["a"]
 */
export const OBJECT_CONSTRUCTOR: ObjectConstructor = Object;

/**
 * The native `Object.prototype` shared by ordinary objects.
 * @group Object
 * @example
 * Object.getPrototypeOf({}) === OBJECT_PROTOTYPE; // => true
 */
// oxlint-disable-next-line typescript/no-wrapper-object-types
export const OBJECT_PROTOTYPE: Object = OBJECT_CONSTRUCTOR.prototype;

/**
 * Represents a generic record object with string keys and any values.
 * @group Object
 */
// oxlint-disable-next-line typescript/no-explicit-any
export type RecordT = Record<string, any>;
