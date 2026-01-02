import "./index.css";
import { Composition, CalculateMetadataFunction } from "remotion";
import { HelloWorld, myCompSchema } from "./HelloWorld";
import { Logo, myCompSchema2 } from "./HelloWorld/Logo";
// テキストアニメーションコンポーネントをインポート
import {
  TextAnimation,
  textAnimationSchema,
} from "./TextAnimation/TextAnimation";
import { z } from "zod";

// calculateMetadata関数を定義
// この関数があると、RemotionスタジオでProps保存機能（フロッピーアイコン）が有効になる
const calculateTextAnimationMetadata: CalculateMetadataFunction<
  z.infer<typeof textAnimationSchema>
> = ({ props }) => {
  // テキストの長さに応じてdurationを動的に計算（オプション）
  const textLength = props.textSettings.content.length;
  // 各文字5フレーム遅延 + 余白として60フレーム
  const calculatedDuration = textLength * 5 + 60;

  return {
    // Propsをそのまま返す（保存機能に必要）
    props,
    // 動的にdurationを計算（テキストが長いほど長くなる）
    durationInFrames: Math.max(calculatedDuration, 90),
  };
};

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* テキストアニメーション - 画面下から一文字ずつ飛び出すアニメーション */}
      <Composition
        id="TextAnimation"
        component={TextAnimation}
        durationInFrames={120} // デフォルト値（calculateMetadataで上書きされる）
        fps={30}
        width={1920}
        height={1080}
        schema={textAnimationSchema}
        // calculateMetadataを追加することでProps保存が有効に！
        calculateMetadata={calculateTextAnimationMetadata}
        defaultProps={{
          // テキスト設定グループ
          textSettings: {
            content: "テキストアニメーション", // 表示するテキスト
            size: 120, // フォントサイズ（px）
          },
          // デザイン設定グループ
          designSettings: {
            textColor: "#FFFFFF", // 白色の文字
            backgroundColor: "#CC9900", // 濃い黄色の背景
          },
        }}
      />

      <Composition
        // You can take the "id" to render a video:
        // npx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        schema={myCompSchema}
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
          logoColor1: "#91EAE4",
          logoColor2: "#86A8E7",
        }}
      />

      {/* Mount any React component to make it show up in the sidebar and work on it individually! */}
      <Composition
        id="OnlyLogo"
        component={Logo}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        schema={myCompSchema2}
        defaultProps={{
          logoColor1: "#91dAE2" as const,
          logoColor2: "#86A8E7" as const,
        }}
      />
    </>
  );
};
