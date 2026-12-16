---
category: Layout
---
Top-bar account button: an initial avatar, the user's name and role, and a dropdown with the User Manual link and Sign out. Reads the signed-in user, so render inside `ShulePreviewProvider` (props `fullName`, `email`, `role` set the sample user). It takes no props itself.

```jsx
<ShulePreviewProvider fullName="Juma Bakari" role="BURSAR"><UserMenu /></ShulePreviewProvider>
```
