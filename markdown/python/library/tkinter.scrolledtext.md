<!-- 원문: https://docs.python.org/3.15/library/tkinter.scrolledtext.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tkinter.scrolledtext`: 스크롤되는 텍스트 위젯

**소스 코드:** [Lib/tkinter/scrolledtext.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/scrolledtext.py)

---

`tkinter.scrolledtext` 모듈은 “올바르게” 동작하도록 구성된 수직 스크롤 막대가 있는 기본 텍스트 위젯을 구현하는 같은 이름의 클래스를 제공합니다. [`ScrolledText`](#tkinter.scrolledtext.ScrolledText "tkinter.scrolledtext.ScrolledText") 클래스를 사용하는 것이 텍스트 위젯과 스크롤 막대를 직접 설정하는 것보다 훨씬 쉽습니다.

텍스트 위젯과 스크롤 막대는 [`Frame`](tkinter.md#tkinter.Frame "tkinter.Frame")에 함께 팩 되며, [`Pack`](tkinter.md#tkinter.Pack "tkinter.Pack"), [`Grid`](tkinter.md#tkinter.Grid "tkinter.Grid"), [`Place`](tkinter.md#tkinter.Place "tkinter.Place") 지오메트리 관리자의 메서드는 `Frame` 객체에서 얻습니다. 이를 통해 [`ScrolledText`](#tkinter.scrolledtext.ScrolledText "tkinter.scrolledtext.ScrolledText") 위젯을 직접 사용하여 대부분의 일반적인 지오메트리 관리 동작을 수행할 수 있습니다.

더욱 구체적인 제어가 필요하면, 다음 어트리뷰트를 사용할 수 있습니다:

**class tkinter.scrolledtext.ScrolledText(*master=None*, *kw*)**
  **frame**
    텍스트 및 스크롤 막대 위젯을 둘러싼 프레임.

  **vbar**
    스크롤 막대 위젯.
