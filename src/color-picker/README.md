# Luna Color Picker

Color picker.

## Demo

https://luna.liriliri.io/?path=/story/color-picker

## Install

Add the following script and style to your page.

```html
<link rel="stylesheet" href="//cdn.jsdelivr.net/npm/luna-color-picker/luna-color-picker.css" />
<script src="//cdn.jsdelivr.net/npm/luna-color-picker/luna-color-picker.js"></script>
```

You can also get it on npm.

```bash
npm install luna-color-picker --save
```

```javascript
import 'luna-color-picker/luna-color-picker.css'
import LunaColorPicker from 'luna-color-picker'
```

## Usage

```javascript
const colorPicker = new LunaColorPicker(container, { color: '#1a73e8' })
colorPicker.on('change', color => console.log(color))
colorPicker.setColor('rgba(0, 0, 0, 0.5)')
```

## Configuration

* alpha(boolean): Whether to show the alpha slider and the alpha field.
* color(string): Initial color.
* disabled(boolean): Whether to disable the picker.
* format('hex' | 'rgba' | 'hsla'): Format of the color value fields, hex, rgba or hsla.

## Api

### getColor(): string

Get the current color, formatted with the current format.

### getFormat(): 'hex' | 'rgba' | 'hsla'

Get the current format.

### setColor(color: string): void

Set the current color, invalid colors are ignored.

### setFormat(format: 'hex' | 'rgba' | 'hsla'): void

Set the current format.
