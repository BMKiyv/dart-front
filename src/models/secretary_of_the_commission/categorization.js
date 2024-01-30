export default [
  {
    filing_status: 'submitted',
    review_status: 'approved',
    buttons: ['print', 'downloadCertificate', 'downloadPDF'],
    comments_visible: true,
    can_comment: false,
    edit: 'not_allowed',
    schedule: 'none',
  },
  {
    filing_status: 'submitted',
    review_status: 'declined',
    buttons: ['print'],
    comments_visible: false,
    can_comment: false,
    edit: 'not_allowed',
    schedule: 'none',
  },
  {
    filing_status: 'submitted',
    review_status: 'waiting_for_voting_date',
    buttons: ['signAndSend', 'sendToComissionHead', 'print'], // check
    comments_visible: true,
    can_comment: false,
    edit: 'not_allowed',
    schedule: 'edit',
  },
  {
    filing_status: 'submitted',
    review_status: 'waiting_for_voting_date_signed',
    buttons: ['signAndSend', 'sendToComissionHead', 'print'], // check
    comments_visible: true,
    can_comment: false,
    edit: 'not_allowed',
    schedule: 'edit',
  },
  {
    filing_status: 'submitted',
    review_status: 'waiting_for_voting',
    buttons: {
      buttonsBeforeVoting: ['print'],
      buttonsDuringVoting: ['preliminaryResults', 'print'],
    },
    comments_visible: true,
    can_comment: false,
    edit: 'not_allowed',
    schedule: 'view',
  },
  {
    filing_status: 'submitted',
    review_status: 'pending_review',
    buttons: ['print'],
    comments_visible: true,
    can_comment: false,
    edit: 'not_allowed',
    schedule: 'none',
  },
];
