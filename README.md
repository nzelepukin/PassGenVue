# Password Generator writen in VUE JS

Created with Vue-Cli 

## Features
- Password length 4–64 (slider or −/+ buttons)
- Cryptographically secure randomness (`crypto.getRandomValues`)
- Flexible character dictionary (the "Character dictionary" panel):
  - edit the name and characters of every set, restore defaults
  - add / remove your own custom sets
  - exclude look-alike characters (`I l 1 | O 0 o`) or any characters you list
  - guarantee at least one character from every selected set
  - pool size and estimated entropy shown live
- Settings are saved in `localStorage`

## Fast run
```
docker run -p 8080:8080 -d j0k3rswork/passgen-vue:v0.0.1
```
![How it looks](https://github.com/nzelepukin/PassGenVue/blob/main/UI.png?raw=true)

## Build and run Docker Image
```
docker build -t pass-gen-vue .
docker run -d -p 8080:8080 pass-gen-vue
```
## Ordinary commands to run localy
Project setup
```
yarn install
```

Compiles and hot-reloads for development
```
yarn serve
```

Compiles and minifies for production
```
yarn build
```

Lints and fixes files
```
yarn lint
```

