import { toBlob } from 'html-to-image';
import { Voter } from '../types';

export async function downloadSlip(node: HTMLElement, voter: Voter) {
  await document.fonts.ready;
  const options = { pixelRatio: 4, backgroundColor: '#ffffff' };
  // Safari প্রথমবার font/ছবি বাদ দিতে পারে, তাই দুবার আঁকা হয়
  await toBlob(node, options);
  const blob = await toBlob(node, options);
  if (!blob) throw new Error('PNG could not be created');

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `voter-slip-${voter.area_code}-${voter.voter_no}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
