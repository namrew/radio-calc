'use strict';
function fspl(distanceKm, freqMHz) {                                                            //Потери по мощности в свободном пространстве, дБ
  return 20 * Math.log10(distanceKm) + 20 * Math.log10(freqMHz) + 32.44;
}

function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

function calcDistanceKm(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(a ** (1 / 2));
}

function findMaxDistance(maxPathLoss, frequency) {                                           //Определение максимальной дальности связи
  const exponent = (maxPathLoss - 20 * Math.log10(frequency) - 32.44) / 20;

  const maxDistanceKm = Math.floor(Math.pow(10, exponent));

  return maxDistanceKm;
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

function validateInput(frequency, distance, txPower, txLoss, rxLoss, txAntennaGain, rxAntennaGain, rxThreshold) {
  if (frequency <= 0) {
    return 'Частота должна быть > 0';
  }

  if (distance < 1 || distance > 1000) {
    return 'Дистанция должна быть от 1 до 1000 км';
  }

  if (txPower > 100 || txPower < -60) {
    return 'Мощность передатчика должна быть от -60 до 100';
  }

  if (txLoss < 0 || txLoss > 80) {
    return 'Потери фидера передатчика должны быть от 0 до 80';
  }

  if (rxLoss < 0 || rxLoss > 80) {
    return 'Потери фидера приёмника должны быть от 0 до 80';
  }

  if (txAntennaGain < -10 || txAntennaGain > 100) {
    return 'Усиление антенны передатчика должно быть от -10 до 100';
  }

  if (rxAntennaGain < -10 || rxAntennaGain > 100) {
    return 'Усиление антенны приёмника должно быть от -10 до 100';
  }

  if (rxThreshold > 0 || rxThreshold < -160) {
    return 'Порог чувствительности приёмника должен быть от -160 до 0';
  }

  return '';
}

function validateCoordinates(latitudeText, longitudeText) {
  if (latitudeText === '' && longitudeText === '') {
    return 'Введите широту и долготу';
  }
  if (latitudeText === '') {
    return 'Введите широту';
  }
  if (longitudeText === '') {
    return 'Введите долготу';
  }

  const latitude = Number(latitudeText);
  const longitude = Number(longitudeText);

  if (latitude < -90 || latitude > 90) {
    return 'Широта должна быть от -90 до 90';
  }

  if (longitude < -180 || longitude > 180) {
    return 'Долгота должна быть от -180 до 180';
  }

  return '';
}

function renderSavedLinks() {

  const sortedLinks = [...savedLinks].sort(function (a, b) {
    return b.maxDistanceKm - a.maxDistanceKm;
  });

  const minDistance = Number(document.querySelector('#minDistance').value);

  const visibleLinks = sortedLinks.filter(function (savedLink) {
    return savedLink.maxDistanceKm >= minDistance;
  });

  const rowsHtml = visibleLinks.map(function (link) {
    return `<tr class="cssSavedLink"><td>${escapeHtml(link.name)}</td><td>${link.frequency}</td><td>${link.txPower}</td><td>${link.maxDistanceKm}</td><td><button data-id="${link.id}" class="deleteBtn">Удалить</button></td></tr>`;
  });

  saveResults.innerHTML = rowsHtml.join('');
}

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function loadSavedLinks() {
  const text = localStorage.getItem('savedLinks');

  if (text === null) {
    return [];
  } else {
    return JSON.parse(text)
  };
}

async function getElevation(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/elevation?latitude=${latitude}&longitude=${longitude}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Сервис высот ответил: ${response.status}`)
  }

  const data = await response.json();

  return data.elevation[0];
}

const calcButton = document.querySelector('#calculateBtn');
const saveButton = document.querySelector('#saveBtn');
const elevationButton = document.querySelector('#elevationBtn');
const results = document.querySelector('#results');
const saveResults = document.querySelector('#saveResults');
const errorOutPut = document.querySelector('#errorOutPut');
const maxDistanceOutput = document.querySelector('#maxDistanceOutput');
const elevationOutPut = document.querySelector('#elevationOutPut');
const elevationError = document.querySelector('#elevationError');
const pathButton = document.querySelector('#pathBtn');
const pathDistance = document.querySelector('#pathDistance');
const pathError = document.querySelector('#pathError');

let savedLinks = loadSavedLinks();
let lastResult = null;


calcButton.addEventListener('click', function () {                                               //Обработчик 'Рассчитать'
  const frequency = Number(document.querySelector('#frequency').value);
  const txPower = Number(document.querySelector('#txPower').value);
  const txLoss = Number(document.querySelector('#txLoss').value);
  const rxLoss = Number(document.querySelector('#rxLoss').value);
  const txAntennaGain = Number(document.querySelector('#txAntennaGain').value);
  const rxAntennaGain = Number(document.querySelector('#rxAntennaGain').value);
  const rxThreshold = Number(document.querySelector('#rxThreshold').value);
  const distance = Number(document.querySelector('#distance').value);

  const error = validateInput(frequency, distance, txPower, txLoss, rxLoss, txAntennaGain, rxAntennaGain, rxThreshold);

  const rows = [];

  if (error) {
    errorOutPut.textContent = error;
    results.innerHTML = '';
    maxDistanceOutput.textContent = '';
    lastResult = null;
    return;
  }

  errorOutPut.textContent = '';

  const maxPathLoss = txPower - txLoss - rxLoss + txAntennaGain + rxAntennaGain - rxThreshold;
  const maxDistance = findMaxDistance(maxPathLoss, frequency);

  maxDistanceOutput.textContent = maxDistance;

  for (let d = 1; d <= distance; d++) {
    const pathLoss = fspl(d, frequency);
    const rxLvl = calcRxLevel(txPower, txLoss, rxLoss, pathLoss, txAntennaGain, rxAntennaGain);
    const margin = calcMargin(rxLvl, rxThreshold);
    const status = linkStatus(margin);
    const cssStatusClass = cssClass(margin);

    rows.push({
      cssStatusClass,
      distance: d,
      pathLoss: pathLoss,
      rxLevel: rxLvl,
      margin,
      status
    });
  }

  let html = '';
  for (const row of rows) {
    html += `<tr class="${row.cssStatusClass}"><td>${row.distance}</td><td>${row.pathLoss.toFixed(2)}</td><td>${row.rxLevel.toFixed(2)}</td><td>${row.margin.toFixed(2)}</td><td class="status">${row.status}</td></tr>`;
  }

  results.innerHTML = html;

  lastResult = {
    frequency: frequency,
    txPower: txPower,
    maxDistanceKm: maxDistance,
  };

});


saveButton.addEventListener('click', function () {                                                //Обработчик 'Сохранить'
  if (lastResult === null) {
    errorOutPut.textContent = 'Сначала рассчитайте линию';
    return;
  }

  const locationName = document.querySelector('#locationName').value.trim();

  if (locationName === '') {
    errorOutPut.textContent = 'Введите название линии';
    return;
  }

  errorOutPut.textContent = '';

  savedLinks.push({ id: Date.now(), name: locationName, ...lastResult });

  localStorage.setItem('savedLinks', JSON.stringify(savedLinks));

  renderSavedLinks();

});


saveResults.addEventListener('click', function (event) {                                            //Обработчик 'Удалить'
  const id = Number(event.target.dataset.id);

  savedLinks = savedLinks.filter(function (link) {
    return link.id !== id;
  });

  localStorage.setItem('savedLinks', JSON.stringify(savedLinks));

  renderSavedLinks();
});


document.querySelector('#minDistance').addEventListener('input', renderSavedLinks);

renderSavedLinks();


elevationButton.addEventListener('click', async function () {                                     //Узнать высоту
  const latitudeText = document.querySelector('#latitude').value;
  const longitudeText = document.querySelector('#longitude').value;
  const error = validateCoordinates(latitudeText, longitudeText);

  elevationOutPut.textContent = '';

  if (error) {
    elevationError.textContent = error;
    return;
  }

  elevationError.textContent = '';

  elevationButton.disabled = true;
  elevationButton.textContent = 'Загрузка';

  try {                                                                                           //Проверка на оффлайн
    const elevation = await getElevation(latitudeText, longitudeText);
    elevationOutPut.textContent = elevation;
  } catch (err) {
    elevationError.textContent = 'Не удалось получить высоту';
    console.error(err);
  } finally {
    elevationButton.disabled = false;
    elevationButton.textContent = 'Узнать высоту';
  }

});


pathButton.addEventListener('click', function () {
  const latitudeA = document.querySelector('#siteALat').value;
  const longitudeA = document.querySelector('#siteALon').value;
  const latitudeB = document.querySelector('#siteBLat').value;
  const longitudeB = document.querySelector('#siteBLon').value;

  pathDistance.textContent = '';
  pathError.textContent = '';

  const errorA = validateCoordinates(latitudeA, longitudeA);
  if (errorA) {
    pathError.textContent = `Точка А: ${errorA}`;
    return;
  }

  const errorB = validateCoordinates(latitudeB, longitudeB);
  if (errorB) {
    pathError.textContent = `Точка Б: ${errorB}`;
    return;
  }

  const distanceKm = calcDistanceKm(Number(latitudeA), Number(longitudeA), Number(latitudeB), Number(longitudeB));

  pathDistance.textContent = distanceKm.toFixed(2);
});
