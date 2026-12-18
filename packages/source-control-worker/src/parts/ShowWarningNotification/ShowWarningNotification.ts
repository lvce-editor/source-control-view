import { RendererWorker } from '@lvce-editor/rpc-registry'

// Legacy desktop views are still created without an application id.
export const showWarningNotification = (message: string, applicationId: string | undefined): Promise<void> => {
  if (applicationId === undefined) {
    return RendererWorker.invoke('Notification.create', 'warning', message)
  }
  return RendererWorker.invoke('Application.execute', applicationId, 'Notification.create', 'warning', message)
}
