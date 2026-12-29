import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PhotoImportScreen from './src/screens/PhotoImportScreen';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

// Mock canvas and ImageTracerBrowser
HTMLCanvasElement.prototype.getContext = () => ({
  drawImage: vi.fn(),
  getImageData: vi.fn(() => new ImageData(100, 100)),
  putImageData: vi.fn(),
}) as any;

vi.mock('@image-tracer-ts/browser', () => ({
  ImageTracerBrowser: {
    fromImageData: vi.fn(async () => '<svg></svg>')
  }
}));

describe('PhotoImportScreen', () => {
  it('processes image', async () => {
    render(
      <BrowserRouter>
        <PhotoImportScreen />
      </BrowserRouter>
    );

    // Mock file upload
    const file = new File(['dummy content'], 'example.png', { type: 'image/png' });
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    // Click convert button
    await waitFor(() => {
       const btn = screen.getByText('Convert to Pages');
       fireEvent.click(btn);
    });

    // Wait for the mock SVG to be set
    await waitFor(() => {
       expect(screen.getByText('Color Now!')).toBeInTheDocument();
    });
  });
});
