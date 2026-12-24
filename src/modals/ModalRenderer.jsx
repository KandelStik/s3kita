import { AnnouncementModal } from './AnnouncementModal.jsx';
import { AttendanceModal } from './AttendanceModal.jsx';
import { DeleteReportModal } from './DeleteReportModal.jsx';
import { EventModal } from './EventModal.jsx';
import { ImageModal } from './ImageModal.jsx';
import { MeetingResultModal } from './MeetingResultModal.jsx';
import { MessageModal } from './MessageModal.jsx';
import { ProcessReportModal } from './ProcessReportModal.jsx';
import { ReportFormModal } from './ReportFormModal.jsx';

const MODALS = {
  msg: MessageModal,
  new: ReportFormModal,
  del: DeleteReportModal,
  proc: ProcessReportModal,
  ann: AnnouncementModal,
  ev: EventModal,
  res: MeetingResultModal,
  img: ImageModal,
  att: AttendanceModal,
};

export function ModalRenderer({ app }) {
  const { modal } = app;

  if (!modal) {
    return null;
  }

  const ActiveModal = MODALS[modal.type];

  return <ActiveModal app={app} modal={modal} />;
}
