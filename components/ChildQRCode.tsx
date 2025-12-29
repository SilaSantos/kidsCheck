import QRCode from 'react-native-qrcode-svg';

type Props = {
  childId: string;
};

export function ChildQRCode({ childId }: Props) {
  return (
    <QRCode
      value={JSON.stringify({ id: childId })}
      size={220}
    />
  );
}
