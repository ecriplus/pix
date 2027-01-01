import _ from 'lodash';

function normalizeAndRemoveAccents(value) {
  // Remove uppercase/spaces/accents/diacritics, see http://stackoverflow.com/a/37511463/827989
  return value
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s/g, '');
}

function removeSpecialCharacters(value) {
  return value
    .toString()
    .replace(/[^a-zA-Z0-9 ]+/g, '')
    .replace('/ {2,}/', ' ')
    .replace(/\s\s+/g, ' ');
}

function applyPreTreatments(value) {
  return value
    .toString()
    .normalize('NFC')
    .replace(/\u00A0/g, ' ');
}

const treatments = {
  t1: normalizeAndRemoveAccents,
  t2: removeSpecialCharacters,
};

/**
 * Extension point of Ecri+ (branch `__EP__allow_overriding_validation_treatments`): replaces the function of a
 * treatment (`t1`, `t2`…) for every solution service (QROC, QROCM-dep, QROCM-ind), which all go through
 * `applyTreatments`. It is a function, not an exported object that a caller mutates: that export was removed once
 * because nothing used it, and the mutation had then no effect and no error.
 * @public
 * @param {Record<string, (value: string) => string>} overrides - the functions by treatment code
 */
function overrideTreatments(overrides) {
  Object.assign(treatments, overrides);
}

function applyTreatments(string, enabledTreatments) {
  let result = string.toString();
  if (_.isEmpty(enabledTreatments)) {
    return result;
  }
  enabledTreatments.toSorted().forEach((treatment) => {
    const treatmentFunction = _.get(treatments, treatment);
    result = treatmentFunction ? treatmentFunction(result) : result;
  });
  return result;
}

export {
  applyPreTreatments,
  applyTreatments,
  normalizeAndRemoveAccents,
  overrideTreatments,
  removeSpecialCharacters,
};
