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

const button = document.querySelector('#calculateBtn');
const results = document.querySelector('#results');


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
  

  for (let d = 1; d <= distance; d++) {
    const pathLoss = fspl(d, frequency);
    const rxLvl = calcRxLevel(txPower, txLoss, rxLoss, pathLoss, txAntennaGain, rxAntennaGain);
    const margin = calcMargin(rxLvl, rxThreshold);
    const status = linkStatus(margin);
    rows.push({ distance: d, pathLoss: pathLoss, rxLevel: rxLvl, margin, status });
  }
  
  let html = '';
  for (const row of rows) {
    html += `<tr><td>${row.distance}</td><td>${row.pathLoss.toFixed(2)}</td><td>${row.rxLevel.toFixed(2)}</td><td>${row.margin.toFixed(2)}</td><td>${row.status}</td></tr>`;
  }

  results.innerHTML = html;
});
