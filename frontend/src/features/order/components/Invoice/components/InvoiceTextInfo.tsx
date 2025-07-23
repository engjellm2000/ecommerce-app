import { StyleSheet, Text, View } from '@react-pdf/renderer';
import { FC, ReactElement } from 'react';

const styles = StyleSheet.create({
  spaceBetween: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', color: '#3E3E3E' },
  titleContainer: { flexDirection: 'row', marginTop: 20 },
  info: { fontSize: 9 }
});

const InvoiceTextInfo: FC = (): ReactElement => {
  return (
    <>
      <View style={styles.titleContainer}>
        <View style={styles.spaceBetween}>
          <View>
            <Text style={styles.info}>Blerë në Ecommerce.com</Text>
            <Text style={styles.info}>Keni ndonjë pyetje për faturën ose pagesën? Na kontaktoni</Text>
          </View>
        </View>
      </View>
    </>
  );
};

export default InvoiceTextInfo;
