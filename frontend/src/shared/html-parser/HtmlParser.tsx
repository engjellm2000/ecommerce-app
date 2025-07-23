// HtmlParser.tsx
import parse, { DOMNode, Element, HTMLReactParserOptions } from 'html-react-parser';
import { FC, ReactElement } from 'react';

import { IHtmlParserProps } from '../shared.interface';

const HtmlParser: FC<IHtmlParserProps> = ({ input }): ReactElement => {
  const options: HTMLReactParserOptions = {
    replace: (domNode: DOMNode) => {
      // Optional: Remove all <br> elements
      if (domNode instanceof Element && domNode.name === 'br') {
        return null; // return null to remove element
      }
    }
  };

  return <>{parse(input, options)}</>;
};

export default HtmlParser;
