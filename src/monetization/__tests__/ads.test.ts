import { createAds } from '../ads';

const setup = (adFree: boolean) => {
  const present = jest.fn().mockResolvedValue(true);
  return { present, ads: createAds({ isAdFree: () => adFree, present }) };
};

test('pas de pub imposée pendant la toute première partie', async () => {
  const { ads, present } = setup(false);
  await ads.showInterstitial('max_back', 0);
  expect(present).not.toHaveBeenCalled();
});

test('pub imposée quand Max rentre, à partir de la 2e partie', async () => {
  const { ads, present } = setup(false);
  await ads.showInterstitial('max_back', 1);
  expect(present).toHaveBeenCalledWith('interstitial');
});

test('« Sans pub » supprime les pubs imposées', async () => {
  const { ads, present } = setup(true);
  await ads.showInterstitial('new_game', 3);
  expect(present).not.toHaveBeenCalled();
});

test('« Sans pub » donne la récompense sans vidéo', async () => {
  const { ads, present } = setup(true);
  await expect(ads.showRewarded('offline_x2')).resolves.toBe(true);
  expect(present).not.toHaveBeenCalled();
});

test('sinon la récompense dépend de la vidéo regardée jusqu’au bout', async () => {
  const present = jest.fn().mockResolvedValue(false);
  const ads = createAds({ isAdFree: () => false, present });
  await expect(ads.showRewarded('blackout_extend')).resolves.toBe(false);
  expect(present).toHaveBeenCalledWith('rewarded');
});
