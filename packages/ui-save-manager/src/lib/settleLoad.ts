export type LoadOutcome<ViewModel> = {status: 'ready'; viewModel: ViewModel} | {status: 'failed'; error: unknown};

export async function settleLoad<ViewModel>(load: Promise<ViewModel>): Promise<LoadOutcome<ViewModel>> {
  try {
    return {status: 'ready', viewModel: await load};
  } catch (error) {
    return {status: 'failed', error};
  }
}
