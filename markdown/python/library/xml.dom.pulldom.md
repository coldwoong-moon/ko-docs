<!-- 원문: https://docs.python.org/3.15/library/xml.dom.pulldom.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `xml.dom.pulldom` — 부분 DOM 트리 구축 지원

**소스 코드:** [Lib/xml/dom/pulldom.py](https://github.com/python/cpython/tree/3.15/Lib/xml/dom/pulldom.py)

---

`xml.dom.pulldom` 모듈은 필요한 경우 문서의 DOM 액세스 가능 조각을 생성하도록 요청할 수도 있는 “풀 구문 분석기(pull parser)”를 제공합니다. 기본 개념은 들어오는 XML 스트림에서 “이벤트”를 끌어와 처리하는 것입니다. 콜백과 함께 이벤트 주도 처리 모델을 마찬가지로 사용하는 SAX와 달리, 풀 구문 분석기의 사용자는 스트림에서 이벤트를 명시적으로 끌어오고, 처리가 완료되거나 에러 조건이 발생할 때까지 해당 이벤트를 루핑할 책임이 있습니다.

참고

신뢰할 수 없거나 인증되지 않은 데이터를 구문 분석해야 하면, [XML 보안](xml.md#xml-security)를 참조하세요.

버전 3.7.1에서 변경: SAX 구문 분석기는 보안을 강화하기 위해 더는 일반 외부 엔티티를 처리하지 않습니다. 외부 엔티티를 처리를 활성화하려면, 사용자 정의 구문 분석기 인스턴스를 전달하십시오:

```python
from xml.dom.pulldom import parse
from xml.sax import make_parser
from xml.sax.handler import feature_external_ges

parser = make_parser()
parser.setFeature(feature_external_ges, True)
parse(filename, parser=parser)
```

예:

```python
from xml.dom import pulldom

doc = pulldom.parse('sales_items.xml')
for event, node in doc:
    if event == pulldom.START_ELEMENT and node.tagName == 'item':
        if int(node.getAttribute('price')) > 50:
            doc.expandNode(node)
            print(node.toxml())
```

`event`는 다음 상수 중 하나이고, `node`는 이벤트의 대상이 되는 노드입니다. 노드는 [`xml.dom`](xml.dom.md#module-xml.dom "xml.dom: Document Object Model API for Python.") 인터페이스를 구현합니다; 노드는 [`PullDOM`](#xml.dom.pulldom.PullDOM "xml.dom.pulldom.PullDOM")에 제공된 DOM 구현이 만들며, 기본값은 [`xml.dom.minidom`](xml.dom.minidom.md#module-xml.dom.minidom "xml.dom.minidom: Minimal Document Object Model (DOM) implementation.")입니다.

**xml.dom.pulldom.START_DOCUMENT**

**xml.dom.pulldom.END_DOCUMENT**
  문서의 시작과 끝. *node*는 [`Document`](xml.dom.md#xml.dom.Document "xml.dom.Document")입니다.

**xml.dom.pulldom.START_ELEMENT**

**xml.dom.pulldom.END_ELEMENT**
  요소의 시작 태그와 끝 태그. *node*는 [`Element`](xml.dom.md#xml.dom.Element "xml.dom.Element")입니다.

**xml.dom.pulldom.CHARACTERS**
  문자 데이터. *node*는 [`Text`](xml.dom.md#xml.dom.Text "xml.dom.Text") 노드입니다.

**xml.dom.pulldom.IGNORABLE_WHITESPACE**
  DTD에 선언된 대로의, 요소 내용에 있는 공백. *node*는 [`Text`](xml.dom.md#xml.dom.Text "xml.dom.Text") 노드입니다.

**xml.dom.pulldom.COMMENT**
  주석. *node*는 [`Comment`](xml.dom.md#xml.dom.Comment "xml.dom.Comment") 노드입니다.

**xml.dom.pulldom.PROCESSING_INSTRUCTION**
  처리 명령(processing instruction). *node*는 [`ProcessingInstruction`](xml.dom.md#xml.dom.ProcessingInstruction "xml.dom.ProcessingInstruction") 노드입니다.

문서는 “평평한(flat)” 이벤트 스트림으로 취급되므로, 문서 “트리”는 묵시적으로 탐색 되며 트리에서의 깊이와 관계없이 원하는 요소를 찾습니다. 다시 말해, 문서 노드의 재귀적 검색과 같은 계층적 문제를 고려할 필요는 없습니다. 하지만, 엘리먼트의 문맥이 중요하다면, 문맥과 관련된 상태를 유지하거나 (즉, 주어진 지점에서 문서의 어느 위치에 있는지 기억함으로써), [`DOMEventStream.expandNode()`](#xml.dom.pulldom.DOMEventStream.expandNode "xml.dom.pulldom.DOMEventStream.expandNode") 메서드를 사용하고 DOM 관련 처리로 전환해야 합니다.

**class xml.dom.pulldom.PullDOM(*documentFactory=None*)**
  SAX 이벤트를 풀 구문 분석기의 이벤트로 변환하는 [`xml.sax.handler.ContentHandler`](xml.sax.handler.md#xml.sax.handler.ContentHandler "xml.sax.handler.ContentHandler")의 서브 클래스. 노드는 만들어지지만, [`expandNode()`](#xml.dom.pulldom.DOMEventStream.expandNode "xml.dom.pulldom.DOMEventStream.expandNode")가 호출되지 않는 한 트리에 추가되지 않습니다. *documentFactory*가 주어지면 문서를 만드는 데 사용되는 DOM 구현입니다; 기본적으로 [`xml.dom.minidom`](xml.dom.minidom.md#module-xml.dom.minidom "xml.dom.minidom: Minimal Document Object Model (DOM) implementation.")의 구현이 사용됩니다.

**class xml.dom.pulldom.SAX2DOM(*documentFactory=None*)**
  만들어진 모든 노드를 트리에 추가하기도 하여 완전한 문서가 만들어지게 하는 [`PullDOM`](#xml.dom.pulldom.PullDOM "xml.dom.pulldom.PullDOM")의 서브 클래스.

**xml.dom.pulldom.parse(*stream_or_string*, *parser=None*, *bufsize=None*)**
  주어진 입력으로부터 [`DOMEventStream`](#xml.dom.pulldom.DOMEventStream "xml.dom.pulldom.DOMEventStream")을 반환합니다. *stream_or_string*은 파일 이름이거나 파일류 객체일 수 있습니다. 주어질 때, *parser*는 [`XMLReader`](xml.sax.reader.md#xml.sax.xmlreader.XMLReader "xml.sax.xmlreader.XMLReader") 객체여야 합니다. 이 함수는 구문 분석기의 문서 처리기를 변경하고 이름 공간 지원을 활성화합니다; 다른 구문 분석기 구성(엔티티 해석기 설정과 같은)은 미리 수행되어 있어야 합니다.

문자열로 XML을 갖고 있다면, [`parseString()`](#xml.dom.pulldom.parseString "xml.dom.pulldom.parseString") 함수를 대신 사용할 수 있습니다:

**xml.dom.pulldom.parseString(*string*, *parser=None*)**
  *string*을 나타내는 [`DOMEventStream`](#xml.dom.pulldom.DOMEventStream "xml.dom.pulldom.DOMEventStream")을 반환합니다. *string*은 [`str`](../builtins/stdtypes.md#str "str") 인스턴스여야 합니다; 바이트열을 구문 분석하려면 바이너리 파일 객체를 [`parse()`](#xml.dom.pulldom.parse "xml.dom.pulldom.parse")에 전달하세요.

**xml.dom.pulldom.default_bufsize**
  [`parse()`](#xml.dom.pulldom.parse "xml.dom.pulldom.parse")의 *bufsize* 매개 변수의 기본값.

  이 변수의 값은 [`parse()`](#xml.dom.pulldom.parse "xml.dom.pulldom.parse")를 호출하기 전에 변경될 수 있으며 새 값이 적용됩니다.

## DOMEventStream 객체

**class xml.dom.pulldom.DOMEventStream(*stream*, *parser*, *bufsize*)**
  [`XMLReader`](xml.sax.reader.md#xml.sax.xmlreader.XMLReader "xml.sax.xmlreader.XMLReader") *parser*가 파일 객체 *stream*에서 읽은 데이터에 대한 이벤트를 생성합니다. 데이터는 한 번에 *bufsize* 바이트씩, 텍스트 스트림의 경우 그만큼의 문자씩 읽습니다.

  버전 3.11에서 변경: [`__getitem__()`](../reference/datamodel.md#object.__getitem__ "object.__getitem__") 메서드 지원은 제거했습니다.

  **getEvent()**
    다음 `(event, node)` 튜플을 반환하거나, 문서의 끝에서는 `None`을 반환합니다. 이벤트와 해당 노드에 대해서는 위를 참조하세요. [`expandNode()`](#xml.dom.pulldom.DOMEventStream.expandNode "xml.dom.pulldom.DOMEventStream.expandNode")가 호출되지 않는 한 현재 노드에는 자식에 대한 정보가 포함되지 않습니다.

  **expandNode(*node*)**
    *node*의 모든 자식을 *node*로 확장합니다. 예:

    ```python
    from xml.dom import pulldom

    xml = '<html><title>Foo</title> <p>Some text <div>and more</div></p> </html>'
    doc = pulldom.parseString(xml)
    for event, node in doc:
        if event == pulldom.START_ELEMENT and node.tagName == 'p':
            # 다음 문장은 '<p/>' 만 인쇄합니다
            print(node.toxml())
            doc.expandNode(node)
            # 다음 문장은 노드와 모든 자식을 인쇄합니다 '<p>Some text <div>and more</div></p>'
            print(node.toxml())
    ```

  **reset()**
    아직 읽지 않은 이벤트를 버리고 새 문서를 구문 분석할 수 있도록 객체를 준비합니다.

  **clear()**
    구문 분석기와 문서를 해제합니다. 스트림은 닫히지 않으며, 객체는 더는 사용할 수 없습니다.
