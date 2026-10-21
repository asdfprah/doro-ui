import ModalRoot from './Modal.vue'
import ModalBody from './ModalBody.vue'
import ModalFooter from './ModalFooter.vue'
import ModalHeader from './ModalHeader.vue'

export const Modal = Object.assign(ModalRoot, {
  Header: ModalHeader,
  Body: ModalBody,
  Footer: ModalFooter,
})

export { ModalBody, ModalFooter, ModalHeader }
export { modalKey, useModalContext } from './modal-context'
export { modalVariants } from './modal.variants'
export type {
  ModalCloseReason,
  ModalContext,
  ModalEmits,
  ModalHeaderProps,
  ModalProps,
  ModalSectionProps,
  ModalSectionSlots,
  ModalSize,
  ModalSlots,
} from './types'
