'use strict';
function fspl(distanceKm, freqMHz) {                                                            //Потери по мощности в свободном пространстве, дБ
  return 20 * Math.log10(distanceKm) + 20 * Math.log10(freqMHz) + 32.44;
}

function calcRxLevel(txPowerDbm, txLoss, rxLoss, pathLoss, txAntennaGain, rxAntennaGain) {      //Расчёт уровня сигнала на приёмнике
  return txPowerDbm - txLoss - rxLoss - pathLoss + txAntennaGain + rxAntennaGain;
}

function calcMargin(rxLevel, rxThreshold) {                                                     //Запас по мощности
  return rxLevel - rxThreshold;
}

function linkStatus(margin) {                                                                   //Определение статуса связи на основе запаса по мощности
  if (margin < 0) {
    return 'нет связи';
  } else if (margin < 10) {
    return 'неустойчивая';
  } else {
    return 'устойчивая';
  }
}

function cssClass(margin) {                                                                     //Определение класса тега статуса связи на основе запаса по мощности
  if (margin < 0) {
    return 'badLink';
  } else if (margin < 10) {
    return 'weakLink';
  } else {
    return 'goodLink';
  }
}

const button = document.querySelector('#calculateBtn');
const results = document.querySelector('#results');
const maxDistanceOutput = document.querySelector('#maxDistanceOutput');


button.addEventListener('click', function () {
  const frequency = Number(document.querySelector('#frequency').value);
  const txPower = Number(document.querySelector('#txPower').value);
  const txLoss = Number(document.querySelector('#txLoss').value);
  const rxLoss = Number(document.querySelector('#rxLoss').value);
  const txAntennaGain = Number(document.querySelector('#txAntennaGain').value);
  const rxAntennaGain = Number(document.querySelector('#rxAntennaGain').value);
  const rxThreshold = Number(document.querySelector('#rxThreshold').value);
  const distance = Number(document.querySelector('#distance').value);
  
  const rows = [];
  
  
  function findMaxDistance() {                                           //Определение максимальной дальности связи
    let distanceKm = 1;
    let maxDistanceKm = 0;
  
    while (calcRxLevel(txPower, txLoss, rxLoss, fspl(distanceKm, frequency), txAntennaGain, rxAntennaGain) >= rxThreshold) {
      maxDistanceKm = distanceKm;
      distanceKm++;
    }
    return maxDistanceKm;
  }

  maxDistanceOutput.textContent = findMaxDistance();

  for (let d = 1; d <= distance; d++) {
    const pathLoss = fspl(d, frequency);
    const rxLvl = calcRxLevel(txPower, txLoss, rxLoss, pathLoss, txAntennaGain, rxAntennaGain);
    const margin = calcMargin(rxLvl, rxThreshold);
    const status = linkStatus(margin);
    const cssStatusClass = cssClass(margin);
    rows.push({ cssStatusClass, distance: d, pathLoss: pathLoss, rxLevel: rxLvl, margin, status });
  }

  let html = '';
  for (const row of rows) {
    html += `<tr class="${row.cssStatusClass}"><td>${row.distance}</td><td>${row.pathLoss.toFixed(2)}</td><td>${row.rxLevel.toFixed(2)}</td><td>${row.margin.toFixed(2)}</td><td class="status">${row.status}</td></tr>`;
  }

  results.innerHTML = html;
});
