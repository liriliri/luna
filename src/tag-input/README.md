# Luna Tag Input

Enter tags with Enter or a comma. Paste comma-separated or multiline text
to add multiple tags. Backspace in an empty field removes the last tag.
Accepts a container or an attached text input. The original input stores
the comma-separated tags for form submission.

## Demo

https://luna.liriliri.io/?path=/story/tag-input

## Install

Add the following script and style to your page.

```html
<link rel="stylesheet" href="//cdn.jsdelivr.net/npm/luna-tag-input/luna-tag-input.css" />
<script src="//cdn.jsdelivr.net/npm/luna-tag-input/luna-tag-input.js"></script>
```

You can also get it on npm.

```bash
npm install luna-tag-input --save
```

```javascript
import 'luna-tag-input/luna-tag-input.css'
import LunaTagInput from 'luna-tag-input'
```

## Usage

```javascript
const tags = new LunaTagInput(container, { value: ['Luna', 'TypeScript'] })
tags.on('change', value => console.log(value))
tags.add('React')
```

## Configuration

* disabled(boolean): Disable editing.
* placeholder(string): Hint shown when there are no tags.
* value(string[]): Initial tags. A supplied input's comma-separated value is used by default.

## Api

### add(tag: string): void

Add a tag.

### focus(): void

Focus the text field.

### getValue(): string[]

Return a copy of the tags.

### remove(tag: string): void

Remove a tag by its text.

### setValue(value: string[]): void

Replace all tags. Empty and duplicate tags are ignored.
