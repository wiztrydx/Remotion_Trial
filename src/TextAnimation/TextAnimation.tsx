import React from "react";
import {
    AbsoluteFill,
    useCurrentFrame,
    useVideoConfig,
    interpolate,
    spring,
} from "remotion";
import { z } from "zod";

// ===== Zodスキーマ定義 =====
// カテゴリごとにグループ化して、Remotion Studioで折りたたみメニューとして表示

// テキスト設定グループ
const textSettingsSchema = z.object({
    // 表示するテキスト
    content: z.string().describe("表示するテキスト"),
    // フォントサイズ
    size: z.number().min(10).max(300).describe("フォントサイズ（10〜300px）"),
});

// デザイン設定グループ
const designSettingsSchema = z.object({
    // 文字の色
    textColor: z.string().describe("文字の色（例: #FFFFFF）"),
    // 背景色
    backgroundColor: z.string().describe("背景色（例: #CC9900）"),
});

// メインスキーマ（カテゴリをグループ化）
export const textAnimationSchema = z.object({
    // テキスト設定グループ
    textSettings: textSettingsSchema.describe("📝 テキスト設定"),
    // デザイン設定グループ
    designSettings: designSettingsSchema.describe("🎨 デザイン設定"),
});

// プロパティの型定義
type TextAnimationProps = z.infer<typeof textAnimationSchema>;

/**
 * TextAnimation コンポーネント
 * 画面下から一文字ずつ飛び出してくるテキストアニメーション
 */
export const TextAnimation: React.FC<TextAnimationProps> = ({
    textSettings,
    designSettings,
}) => {
    // グループから各プロパティを取り出す
    const { content: text, size: fontSize } = textSettings;
    const { textColor, backgroundColor } = designSettings;

    // 現在のフレーム数を取得
    const frame = useCurrentFrame();
    // ビデオ設定（fps）を取得
    const { fps } = useVideoConfig();

    // テキストを一文字ずつの配列に分割
    const characters = text.split("");

    // フォントサイズに応じた移動距離を計算
    const moveDistance = fontSize * 1.25;
    // フォントサイズに応じた影のサイズを計算
    const shadowSize = Math.max(2, fontSize / 30);

    return (
        // 画面全体を覆うコンテナ
        <AbsoluteFill
            style={{
                backgroundColor: backgroundColor, // 背景色（Props経由）
                display: "flex",
                justifyContent: "center", // 水平方向中央寄せ
                alignItems: "center", // 垂直方向中央寄せ
            }}
        >
            {/* 文字を横並びにするためのflexコンテナ */}
            <div
                style={{
                    display: "flex",
                    flexDirection: "row",
                }}
            >
                {/* 各文字をマップして個別にアニメーション */}
                {characters.map((char, index) => {
                    // 各文字のアニメーション開始フレーム（5フレームずつ遅延）
                    const delay = index * 5;

                    // スプリングアニメーションでバウンス効果を追加
                    // フレームが遅延分を超えたらアニメーション開始
                    const springValue = spring({
                        fps,
                        frame: frame - delay, // 遅延を適用
                        config: {
                            damping: 12, // バウンスの減衰度（高いほど早く収まる）
                            stiffness: 200, // ばねの硬さ（高いほど早く動く）
                            mass: 0.5, // 質量（動きの重さ）
                        },
                    });

                    // Y軸方向の移動量を計算
                    // スプリング値が0のとき画面外（下から移動距離分）、1になると元の位置（0）
                    const translateY = interpolate(
                        springValue,
                        [0, 1], // 入力範囲
                        [moveDistance, 0] // 出力範囲（フォントサイズに応じた距離から0pxへ移動）
                    );

                    // 透明度のアニメーション
                    // スプリング値に連動して0から1へフェードイン
                    const opacity = interpolate(
                        springValue,
                        [0, 0.5], // 入力範囲（0から0.5の間で完全に不透明に）
                        [0, 1], // 出力範囲
                        {
                            extrapolateRight: "clamp", // 値が範囲を超えないように制限
                        }
                    );

                    return (
                        <span
                            key={index}
                            style={{
                                display: "inline-block", // インラインブロックにして変形を有効に
                                transform: `translateY(${translateY}px)`, // Y軸移動
                                opacity, // 透明度
                                color: textColor, // 文字の色（Props経由）
                                fontSize: `${fontSize}px`, // フォントサイズ（Props経由）
                                fontWeight: 900, // 太字（最大値）
                                fontFamily:
                                    '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif', // 太めの日本語フォント
                                letterSpacing: `${fontSize * 0.067}px`, // フォントサイズに応じた文字間隔
                                textShadow: `${shadowSize}px ${shadowSize}px ${shadowSize * 2}px rgba(0, 0, 0, 0.3)`, // フォントサイズに応じた影
                            }}
                        >
                            {char}
                        </span>
                    );
                })}
            </div>
        </AbsoluteFill>
    );
};
