'use client';

import { useEffect, useState } from 'react';

type FeedbackType = 'correct' | 'wrong' | '';

export default function Home() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState<FeedbackType>('');
  const [score, setScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);

  const maxQuestions = 10;

  // 🔊 音
  const playSound = (type: 'correct' | 'wrong') => {
    const AudioContextClass =
      window.AudioContext ||
      (window as any).webkitAudioContext;

    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === 'correct') {
      oscillator.frequency.value = 880;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.15;
    } else {
      oscillator.frequency.value = 220;
      oscillator.type = 'square';
      gainNode.gain.value = 0.12;
    }

    oscillator.start();

    setTimeout(() => {
      oscillator.stop();
      audioContext.close();
    }, type === 'correct' ? 180 : 250);
  };

  // 問題生成（10以下）
  const generateProblem = () => {
    let num1, num2;

    do {
      num1 = Math.floor(Math.random() * 9) + 1;
      num2 = Math.floor(Math.random() * 9) + 1;
    } while (num1 + num2 > 10);

    setA(num1);
    setB(num2);
    setFeedback('');
    setFeedbackType('');
  };

  useEffect(() => {
    generateProblem();
  }, []);

  const checkAnswer = (answer: number) => {
    if (gameFinished) return;

    const isCorrect = answer === a + b;
    const nextCount = questionCount + 1;

    if (isCorrect) {
      playSound('correct');
      setFeedback('せいかい！ すごい！');
      setFeedbackType('correct');
      setScore(score + 1);
    } else {
      playSound('wrong');
      setFeedback(`おしい！ こたえは ${a + b} だよ`);
      setFeedbackType('wrong');
    }

    setQuestionCount(nextCount);

    if (nextCount >= maxQuestions) {
      setGameFinished(true);
      return;
    }

    setTimeout(() => {
      generateProblem();
    }, 1200);
  };

  const resetGame = () => {
    setScore(0);
    setQuestionCount(0);
    setGameFinished(false);
    setFeedback('');
    setFeedbackType('');
    generateProblem();
  };

  const getFinalMessage = () => {
    if (score === 10) return '満点！すばらしい！';
    if (score >= 8) return 'すごい！とてもじょうず！';
    if (score >= 5) return 'がんばったね！';
    return 'さいごまでできたね！えらい！';
  };

  // 🍞 パン表示（5で改行・左揃え）
  const renderDots = (count: number) => {
    const firstRow = Math.min(count, 5);
    const secondRow = Math.max(count - 5, 0);

    const renderRow = (rowCount: number) => (
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-start',
          gap: '8px',
          minHeight: '28px',
          marginBottom: '6px',
        }}
      >
        {Array.from({ length: rowCount }, (_, i) => (
          <div key={i} style={{ fontSize: '26px' }}>
            🍞
          </div>
        ))}
      </div>
    );

    return (
      <div style={{ minWidth: '170px', margin: '0' }}>
        {renderRow(firstRow)}
        {secondRow > 0 && renderRow(secondRow)}
      </div>
    );
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: '#fff8e7',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '24px',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '760px',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          padding: '32px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          textAlign: 'center',
        }}
      >

        {/* 🔽 タイトル（画像＋文字） */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            marginBottom: '20px',
          }}
        >
          <img
            src="/remoname.png"
            alt="キャラクター"
            style={{
              width: '120px',
              height: 'auto',
            }}
          />

          <h1
            style={{
              fontSize: '40px',
              margin: 0,
            }}
          >
             たしざんゲーム
          </h1>
        </div>

        {!gameFinished ? (
          <>
            <div style={{ fontSize: '24px', marginBottom: '12px', fontWeight: 'bold' }}>
              {questionCount + 1} もんめ / {maxQuestions} もん
            </div>

            <div style={{ fontSize: '28px', marginBottom: '24px' }}>
              いまの てんすう：{score}
            </div>

            <div style={{ fontSize: '64px', fontWeight: 'bold', marginBottom: '20px' }}>
              {a} + {b} = ?
            </div>

            {/* 🍞 パン表示 */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                gap: '24px',
                marginBottom: '28px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: '24px', marginBottom: '10px' }}>{a}</div>
                {renderDots(a)}
              </div>

              <div style={{ fontSize: '40px', fontWeight: 'bold', marginTop: '20px' }}>
                ＋
              </div>

              <div>
                <div style={{ fontSize: '24px', marginBottom: '10px' }}>{b}</div>
                {renderDots(b)}
              </div>
            </div>

            {/* 答えボタン */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '12px',
                marginBottom: '28px',
              }}
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  onClick={() => checkAnswer(num)}
                  style={{
                    fontSize: '32px',
                    padding: '20px 0',
                    borderRadius: '16px',
                    border: 'none',
                    backgroundColor: '#fbbf24',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                >
                  {num}
                </button>
              ))}
            </div>

            <div
              style={{
                minHeight: '48px',
                fontSize: '28px',
                fontWeight: 'bold',
                color:
                  feedbackType === 'correct'
                    ? '#d97706'
                    : feedbackType === 'wrong'
                    ? '#2563eb'
                    : '#333333',
              }}
            >
              {feedback}
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: '52px', fontWeight: 'bold', marginBottom: '24px' }}>
              おしまい！
            </div>

            <div style={{ fontSize: '36px', marginBottom: '16px', fontWeight: 'bold' }}>
              {score} / {maxQuestions} てん
            </div>

            <div style={{ fontSize: '28px', marginBottom: '32px' }}>
              {getFinalMessage()}
            </div>

            <button
              onClick={resetGame}
              style={{
                fontSize: '28px',
                padding: '16px 32px',
                borderRadius: '16px',
                border: 'none',
                backgroundColor: '#f59e0b',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              もういちど あそぶ
            </button>
          </>
        )}
      </div>
    </main>
  );
}