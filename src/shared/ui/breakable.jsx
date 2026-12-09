import { Fragment } from 'react';

/**
 * Lets long package names (smart_inapp_purchase) wrap after an underscore
 * instead of mid-word: a <wbr> follows every "_". Plain text otherwise.
 */
export default function breakable(text) {
  if (typeof text !== 'string' || !text.includes('_')) return text;
  return text.split('_').map((part, index, parts) => (
    <Fragment key={index}>
      {part}
      {index < parts.length - 1 ? (
        <>
          _<wbr />
        </>
      ) : null}
    </Fragment>
  ));
}
