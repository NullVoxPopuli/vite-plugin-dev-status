export interface Options {
  /**
  * Additional HTML to insert into the DOM while loading
  */
  loadingHTML?: string;
  /**
   * if passed, will wait to hide the loader until this selector appears.
   * Can help reduce flashing between load phases.
   */
  selector?: string;
}
