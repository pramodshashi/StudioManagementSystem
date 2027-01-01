export const STUDIO_NAME = 'Sahasra Studio'
export const SYSTEM_NAME = `${STUDIO_NAME} Management System`

/** Logo for printed documents. Uses a full URL because they open in their own blank window. */
export const getPrintLogoHTML = () =>
  `<img src="${window.location.origin}/assets/logo-mark.jpg" alt="" style="width:56px;height:56px;border-radius:10px;vertical-align:middle;margin-right:12px">`
