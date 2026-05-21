import { Button, CloseButton, Dialog, Portal } from "@chakra-ui/react";
import { Component, type PropsWithChildren } from "react";

type ErrorBoundaryProps = PropsWithChildren;

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error, errorInfo: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ error, errorInfo });
    console.error("Error caught in ErrorBoundary:", error, errorInfo);
  }

  setOpen(isOpen: boolean) {
    if (!isOpen) {
      location.reload();
    }
  }

  render() {
    return (
      <>
        <Dialog.Root
          motionPreset="scale"
          placement="center"
          lazyMount
          open={!!this.state.error}
          onOpenChange={(e) => this.setOpen(e.open)}
        >
          <Portal>
            <Dialog.Backdrop />
            <Dialog.Positioner>
              <Dialog.Content>
                <Dialog.Header>
                  <Dialog.Title>An error occurred</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>{this.state.error?.message}</Dialog.Body>
                <Dialog.Footer>
                  <Dialog.ActionTrigger asChild>
                    <Button>Ok</Button>
                  </Dialog.ActionTrigger>
                </Dialog.Footer>
                <Dialog.CloseTrigger asChild>
                  <CloseButton size="sm" />
                </Dialog.CloseTrigger>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>
        {this.props.children}
      </>
    );
  }
}
