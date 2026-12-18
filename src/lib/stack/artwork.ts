export interface CompanyArt {
  logo: string;
  drawing: string;
}

// Only build-generated asset URLs are used here. The standalone study supplies data URLs.
export function companyImages(art?: CompanyArt) {
  if (!art) return '';
  return `<img class="company-drawing" src="${art.drawing}" alt="" width="600" height="260" />
          <img class="company-logo" src="${art.logo}" alt="" width="80" height="80" />`;
}
