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
const output = document.querySelector('#out');

button.addEventListener('click', function() {
  const frequency = Number(document.querySelector('#frequency').value);
  const txPower = Number(document.querySelector('#txPower').value);
  const txLoss = Number(document.querySelector('#txLoss').value);
  const rxLoss = Number(document.querySelector('#rxLoss').value);
  const txAntennaGain = Number(document.querySelector('#txAntennaGain').value);
  const rxAntennaGain = Number(document.querySelector('#rxAntennaGain').value);
  const rxThreshold = Number(document.querySelector('#rxThreshold').value);
  const distance = Number(document.querySelector('#distance').value);

  const pathLoss = fspl(distance, frequency);
  const rxLevel = calcRxLevel(txPower, txLoss, rxLoss, pathLoss, txAntennaGain, rxAntennaGain);
  const margin = calcMargin(rxLevel, rxThreshold);
  const status = linkStatus(margin);
  output.textContent = `Потери за ${distance} км при частоте ${frequency} MHz: ${pathLoss.toFixed(2)} dB, уровень сигнала на приёмнике: ${(rxLevel).toFixed(2)} dBm, запас по мощности: ${(margin).toFixed(2)} dB, статус связи: ${status}`;
});
