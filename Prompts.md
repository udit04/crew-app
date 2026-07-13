# Prompts used

---

## 1. Initial implementation plan

```
This is a RN project. It has 2 screens and one performance overlay component. Follow below architecture patterns.
1) The folder structure should have screens, components, hooks, data, constants, services, types, utils.
2) Write a skill in parallel to generate this scaffolding for any project going forward.
3) The business logic, the UI layer and the services layer should be seperate
4) Use shopify flashlist npm module for large lists rendering and Flatlist for relatively smaller list rendering
5) Update Readme.md with all information under different headings
6) Since it is two screen only app, context can be used if needed to store state.
```

---

## 2. Bottom sheet changes

```
1) BottomSheetTextInput should be visible even when bottomsheet is half visible too. Use KeboardAvodingView as well, since when input field is tapped the keyboard comes one layer above it. 
2) The returnKeyType should be send rather than go.
3) The input field should also consider safe area view and bottom and top insets.
```

---

## 3. Bottom sheet as route + keyboard-aware input

```
Changes:-
1) The bottomsheet should be another route that should be opened, since when the bottomsheet is in open state and user presses back button, it exits the app rather than just closing the bottomsheet.
2) Input field is keyboard-aware: rises with the keyboard when the sheet is at full height. This means that the input should be just above the keyboard when the keyboard is open and at the orignal footer when the keyboard is not there. If needed, it can be extracted out the input as a footer component
3) listHeader component should not be scrollable. It should be sticky.
4) the input box should be sticky to the bottom
```