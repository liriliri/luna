# Luna Param Panel

Parameter panel for tweaking object properties at runtime.

The panel is either embedded into a specified element, or floats over
the page, attached to document.body.

## Demo

https://luna.liriliri.io/?path=/story/param-panel

## Install

Add the following script and style to your page.

```html
<link rel="stylesheet" href="//cdn.jsdelivr.net/npm/luna-color-picker/luna-color-picker.css" />
<link rel="stylesheet" href="//cdn.jsdelivr.net/npm/luna-param-panel/luna-param-panel.css" />
<script src="//cdn.jsdelivr.net/npm/luna-color-picker/luna-color-picker.js"></script>
<script src="//cdn.jsdelivr.net/npm/luna-param-panel/luna-param-panel.js"></script>
```

You can also get it on npm.

```bash
npm install luna-param-panel luna-color-picker --save
```

```javascript
import 'luna-color-picker/luna-color-picker.css'
import 'luna-param-panel/luna-param-panel.css'
import LunaParamPanel from 'luna-param-panel'
```

## Usage

```javascript
// embed into a specified element
const panel = new LunaParamPanel(container, { title: 'Params' })
panel.add(params, 'speed', { min: 0, max: 100, step: 0.1 })

// or float over the page, attached to document.body
const globalPanel = new LunaParamPanel({ title: 'Params' })
globalPanel.add(params, 'speed', { min: 0, max: 100, step: 0.1 })
```

## Configuration

* title(string): Title of the panel.

## Api

### add(object: any, property: string, options?: IBindingOptions): IBinding

Add a control bound to an object property, the control type is inferred
from the value of the property.

### addColor(object: any, property: string, options?: IBindingOptions): IBinding

Add a color control bound to an object property.

### addFolder(title: string): IFolder

Add a folder, folders can be nested.

### addHtml(html: string | HTMLElement): IHtmlItem

Add a custom html block.

### addListening(binding: IBinding): void

Register a binding which watches its object.

### getTheme(): 'light' | 'dark'

Current theme name, light or dark.

### remove(binding: IBinding): void

Remove a control from the panel.

### removeListening(binding: IBinding): void

Unregister a binding which watches its object.

### startListen(): void

Watch all the bound objects and refresh the controls when the properties
are changed by other code.

### stopListen(): void

Stop watching the bound objects.

## Types

### IBinding

* container(HTMLElement): The root element of the binding.
* label(string): Label displayed in the panel.
* object(any): The bound object.
* property(string): The bound property name.
* destroy(function): Remove the binding.
* getOption(function): Get an option of the binding.
* getValue(function): Get the current value of the bound property.
* setOption(function): Set an option of the binding, the control is updated accordingly.
* setValue(function): Set the value of the bound property.
* startListen(function): Watch the bound object and refresh the control when it changes.
* updateDisplay(function): Refresh the control from the bound property.

### IBindingHost

* addListening(function): Register a binding which watches its object.
* emit(function): Emit an event.
* getTheme(function): Current theme name, light or dark.
* removeListening(function): Unregister a binding which watches its object.

### IBindingOptions

* alpha(boolean): Whether the color binding supports the alpha channel.
* label(string): Label displayed in the panel, defaults to the property name.
* max(number): Max value of a number binding.
* min(number): Min value of a number binding.
* options(string[] | PlainObj<string>): Options of a select binding, a map of label to value or a list of values.
* step(number): Step of a number binding.

### IFolder

* container(HTMLElement): The root element of the folder.
* title(string): Title of the folder.
* add(function): Add a control bound to an object property.
* addColor(function): Add a color control bound to an object property.
* addFolder(function): Add a sub folder.
* addHtml(function): Add a custom html block.
* close(function): Collapse the folder.
* destroy(function): Destroy the folder and all its controls.
* getOption(function): Get an option of the folder.
* isOpen(function): Whether the folder is expanded.
* open(function): Expand the folder.
* remove(function): Remove a control from the folder.
* setOption(function): Set an option of the folder.
* toggle(function): Toggle the folder.

### IHtmlItem

* container(HTMLElement): The root element of the html block.
* destroy(function): Remove the html block.
