<!-- 원문: https://docs.python.org/3.15/library/xml.dom.minidom.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `xml.dom.minidom` — 최소 DOM 구현

**소스 코드:** [Lib/xml/dom/minidom.py](https://github.com/python/cpython/tree/3.15/Lib/xml/dom/minidom.py)

---

`xml.dom.minidom`은 다른 언어의 것과 비슷한 API를 가진 문서 객체 모델(Document Object Model) 인터페이스의 최소 구현입니다. 전체 DOM보다 단순하고 훨씬 더 작도록 의도되었습니다. 아직 DOM에 능숙하지 않은 사용자는 XML 처리에 대신 [`xml.etree.ElementTree`](xml.etree.elementtree.md#module-xml.etree.ElementTree "xml.etree.ElementTree: Implementation of the ElementTree API.") 모듈을 사용하는 것을 고려해야 합니다.

참고

신뢰할 수 없거나 인증되지 않은 데이터를 구문 분석해야 하면, [XML 보안](xml.md#xml-security)를 참조하세요.

DOM 응용 프로그램은 일반적으로 어떤 XML을 DOM으로 구문 분석하는 것으로 시작합니다. `xml.dom.minidom`에서, 이것은 구문 분석 함수들을 통해 이루어집니다:

```python
from xml.dom.minidom import parse, parseString

dom1 = parse('c:\\temp\\mydata.xml')  # 파일명으로 XML 파일을 구문 분석합니다

datasource = open('c:\\temp\\mydata.xml')
dom2 = parse(datasource)  # 열린 파일을 구문 분석합니다

dom3 = parseString('<myxml>Some data<empty/> some more data</myxml>')
```

[`parse()`](#xml.dom.minidom.parse "xml.dom.minidom.parse") 함수는 파일명이나 열린 파일 객체를 취할 수 있습니다.

**xml.dom.minidom.parse(*filename_or_file*, *parser=None*, *bufsize=None*)**
  주어진 입력에서 `Document`를 반환합니다. *filename_or_file*은 파일명이나 파일류 객체일 수 있습니다. 제공되면, *parser*는 SAX2 구문 분석기 객체여야 합니다. 이 함수는 구문 분석기의 문서 처리기를 변경하고 이름 공간 지원을 활성화합니다; 다른 구문 분석기 구성(엔티티 해석기 설정과 같은)은 미리 수행되어 있어야 합니다.

문자열로 XML을 갖고 있다면, [`parseString()`](#xml.dom.minidom.parseString "xml.dom.minidom.parseString") 함수를 대신 사용할 수 있습니다:

**xml.dom.minidom.parseString(*string*, *parser=None*)**
  *string*을 표현하는 `Document`를 반환합니다. 이 메서드는 문자열에 대한 [`io.StringIO`](io.md#io.StringIO "io.StringIO") 객체를 만들고 이를 [`parse()`](#xml.dom.minidom.parse "xml.dom.minidom.parse")에 전달합니다.

두 함수 모두 문서의 내용을 표현하는 `Document` 객체를 반환합니다.

[`parse()`](#xml.dom.minidom.parse "xml.dom.minidom.parse")와 [`parseString()`](#xml.dom.minidom.parseString "xml.dom.minidom.parseString") 함수가 하는 일은 XML 구문 분석기를 “DOM 빌더”와 연결하는 것인데, DOM 빌더는 모든 SAX 구문 분석기에서 구문 분석 이벤트를 받아들여 DOM 트리로 변환할 수 있습니다. 함수의 이름이 오해를 살 수도 있지만, 인터페이스를 배울 때는 이해하기 쉽습니다. 문서의 구문 분석은 이 함수들이 반환하기 전에 완료됩니다. 단지 이 함수들이 구문 분석기 구현 자체를 제공하지 않을 뿐입니다.

“DOM 구현(DOM Implementation)” 객체의 메서드를 호출하여 `Document`를 만들 수도 있습니다. 이 객체는 [`xml.dom`](xml.dom.md#module-xml.dom "xml.dom: Document Object Model API for Python.") 패키지나 `xml.dom.minidom` 모듈에 있는 `getDOMImplementation()` 함수를 호출하여 얻을 수 있습니다. 일단 `Document`가 있으면, 자식 노드를 추가하여 DOM을 채울 수 있습니다:

```python
from xml.dom.minidom import getDOMImplementation

impl = getDOMImplementation()

newdoc = impl.createDocument(None, "some_tag", None)
top_element = newdoc.documentElement
text = newdoc.createTextNode('Some textual content.')
top_element.appendChild(text)
```

일단 DOM 문서 객체를 얻으면, 프로퍼티와 메서드를 통해 XML 문서의 일부에 액세스 할 수 있습니다. 이러한 프로퍼티들은 DOM 명세에 정의되어 있습니다. 문서 객체의 주 프로퍼티는 `documentElement` 프로퍼티입니다. XML 문서의 메인 엘리먼트를 제공합니다: 모든 다른 것들을 담는 것. 예제 프로그램은 다음과 같습니다:

```python
dom3 = parseString("<myxml>Some data</myxml>")
assert dom3.documentElement.tagName == "myxml"
```

DOM 트리를 다 사용했으면, 선택적으로 `unlink()` 메서드를 호출하여 이제 필요 없는 객체의 조기 정리를 유도할 수 있습니다. `unlink()`는 노드와 그 자손을 사실상 쓸모없게 만드는, DOM API에 대한 `xml.dom.minidom` 전용 확장입니다. 호출하지 않으면, 파이썬의 가비지 수거기가 결국 트리의 객체들을 처리합니다.

더 보기

**[Document Object Model (DOM) Level 1 Specification](https://www.w3.org/TR/REC-DOM-Level-1/)**
  `xml.dom.minidom`이 지원하는 DOM에 대한 W3C 권고.

## DOM 객체

파이썬용 DOM API의 정의는 [`xml.dom`](xml.dom.md#module-xml.dom "xml.dom: Document Object Model API for Python.") 모듈 설명서의 일부로 제공됩니다. 이 절에서는 API와 `xml.dom.minidom` 간의 차이점을 나열합니다.

**Node.unlink()**
  순환 GC가 없는 파이썬 버전에서 가비지 수집되도록 DOM 내의 내부 참조를 끊습니다. 순환 GC를 사용할 수 있더라도, 이를 사용하면 대량의 메모리를 더 빨리 사용할 수 있도록 하므로, 더 필요 없게 되는 즉시 DOM 객체에 대해 이를 호출하는 것이 좋습니다. `Document` 객체에서만 호출하면 되지만, 해당 노드의 자식을 삭제하기 위해 자식 노드에서 호출할 수 있습니다.

  [`with`](../reference/compound_stmts.md#with) 문을 사용하면 이 메서드를 명시적으로 호출하지 않아도 됩니다. 다음 코드는 `with` 블록이 종료될 때 *dom*을 자동으로 unlink 합니다:

  ```python
  with xml.dom.minidom.parse(datasource) as dom:
      ... # dom으로 작업합니다.
  ```

**Node.writexml(*writer*, *indent=''*, *addindent=''*, *newl=''*, *encoding=None*, *standalone=None*)**
  기록기(writer) 객체에 XML을 씁니다. 기록기는 입력으로 텍스트를 받지만 바이트열은 받지 않습니다, 파일 객체 인터페이스와 일치하는 `write()` 메서드를 가져야 합니다. *indent* 매개 변수는 현재 노드의 들여쓰기입니다. *addindent* 매개 변수는 현재 노드의 서브 노드에 사용할 증분(incremental) 들여쓰기입니다. *newl* 매개 변수는 개행을 끝내는 데 사용할 문자열을 지정합니다.

  `Document` 노드의 경우, 추가 키워드 인자 *encoding*을 사용하여 XML 헤더의 인코딩 필드를 지정할 수 있습니다.

  유사하게, *standalone* 인자를 명시적으로 지정하면 standalone 문서 선언이 XML 문서의 프롤로그에 추가됩니다. 값이 `True`로 설정되면 `standalone="yes"`가 추가되고, 그렇지 않으면 `"no"`로 설정됩니다. 인자를 명시하지 않으면 문서에서 선언을 생략합니다.

  예를 들어 주석에 `"--"`가 포함되거나 CDATA 섹션에 `"]]>"`가 포함된 경우처럼, 노드의 내용을 XML로 표현할 수 없으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 문자는 검사하지 않습니다: 텍스트, 어트리뷰트 값, 그리고 주석, 처리 명령, CDATA 섹션의 내용은 있는 그대로 기록됩니다. XML에서 허용되지 않는 문자가 포함될 수 있으면, 직렬화하기 전에 [`xml.is_valid_text()`](xml.md#xml.is_valid_text "xml.is_valid_text")로 검사하세요.

  버전 3.8에서 변경: [`writexml()`](#xml.dom.minidom.Node.writexml "xml.dom.minidom.Node.writexml") 메서드는 이제 사용자가 지정한 어트리뷰트 순서를 유지합니다.

  버전 3.9에서 변경: *standalone* 매개 변수를 추가했습니다.

**Node.toxml(*encoding=None*, *standalone=None*)**
  DOM 노드가 나타내는 XML이 포함된 문자열이나 바이트열을 반환합니다.

  명시적인 *encoding* [[1]](#id3) 인자를 사용하면, 결과는 지정된 인코딩의 바이트열 입니다. *encoding* 인자가 없으면, 결과는 유니코드 문자열이며, 결과 문자열의 XML 선언은 인코딩을 지정하지 않습니다. UTF-8이 XML의 기본 인코딩이기 때문에, UTF-8 이외의 인코딩으로 이 문자열을 인코딩하는 것은 올바르지 않습니다.

  *standalone* 인자는 [`writexml()`](#xml.dom.minidom.Node.writexml "xml.dom.minidom.Node.writexml")에서와 동일하게 동작합니다.

  버전 3.8에서 변경: [`toxml()`](#xml.dom.minidom.Node.toxml "xml.dom.minidom.Node.toxml") 메서드는 이제 사용자가 지정한 어트리뷰트 순서를 유지합니다.

  버전 3.9에서 변경: *standalone* 매개 변수를 추가했습니다.

**Node.toprettyxml(*indent='\t'*, *newl='\n'*, *encoding=None*, *standalone=None*)**
  문서의 예쁘게 인쇄된 버전을 반환합니다. *indent*는 들여쓰기 문자열을 지정하고 기본값은 탭입니다; *newl*은 각 줄의 끝에서 방출되는 문자열을 지정하고 기본값은 `\n`입니다.

  *encoding* 인자는 [`toxml()`](#xml.dom.minidom.Node.toxml "xml.dom.minidom.Node.toxml")의 해당 인자처럼 동작합니다.

  *standalone* 인자는 [`writexml()`](#xml.dom.minidom.Node.writexml "xml.dom.minidom.Node.writexml")에서와 동일하게 동작합니다.

  버전 3.8에서 변경: [`toprettyxml()`](#xml.dom.minidom.Node.toprettyxml "xml.dom.minidom.Node.toprettyxml") 메서드는 이제 사용자가 지정한 어트리뷰트 순서를 유지합니다.

  버전 3.9에서 변경: *standalone* 매개 변수를 추가했습니다.

## DOM 예제

이 예제 프로그램은 간단한 프로그램의 상당히 현실적인 예입니다. 이 특별한 경우에, 우리는 DOM의 유연성을 크게 활용하지 않습니다.

```python
import xml.dom.minidom

document = """\
<slideshow>
<title>Demo slideshow</title>
<slide><title>Slide title</title>
<point>This is a demo</point>
<point>Of a program for processing slides</point>
</slide>

<slide><title>Another demo slide</title>
<point>It is important</point>
<point>To have more than</point>
<point>one slide</point>
</slide>
</slideshow>
"""

dom = xml.dom.minidom.parseString(document)

def getText(nodelist):
    rc = []
    for node in nodelist:
        if node.nodeType == node.TEXT_NODE:
            rc.append(node.data)
    return ''.join(rc)

def handleSlideshow(slideshow):
    print("<html>")
    handleSlideshowTitle(slideshow.getElementsByTagName("title")[0])
    slides = slideshow.getElementsByTagName("slide")
    handleToc(slides)
    handleSlides(slides)
    print("</html>")

def handleSlides(slides):
    for slide in slides:
        handleSlide(slide)

def handleSlide(slide):
    handleSlideTitle(slide.getElementsByTagName("title")[0])
    handlePoints(slide.getElementsByTagName("point"))

def handleSlideshowTitle(title):
    print(f"<title>{getText(title.childNodes)}</title>")

def handleSlideTitle(title):
    print(f"<h2>{getText(title.childNodes)}</h2>")

def handlePoints(points):
    print("<ul>")
    for point in points:
        handlePoint(point)
    print("</ul>")

def handlePoint(point):
    print(f"<li>{getText(point.childNodes)}</li>")

def handleToc(slides):
    for slide in slides:
        title = slide.getElementsByTagName("title")[0]
        print(f"<p>{getText(title.childNodes)}</p>")

handleSlideshow(dom)
```

## minidom과 DOM 표준

`xml.dom.minidom` 모듈은 기본적으로 일부 DOM 2 기능(주로 이름 공간 기능)을 갖춘 DOM 1.0 호환 DOM입니다.

파이썬에서 DOM 인터페이스의 사용법은 간단합니다. 다음과 같은 매핑 규칙이 적용됩니다:

- 인터페이스는 인스턴스 객체를 통해 액세스 됩니다. 응용 프로그램은 클래스를 직접 인스턴스로 만들어서는 안 됩니다; `Document` 객체에서 제공되는 생성자 함수를 사용해야 합니다. 파생 인터페이스는 베이스 인터페이스의 모든 연산(및 어트리뷰트)과 새로운 연산을 지원합니다.
- 연산은 메서드로 사용됩니다. DOM은 [`in`](../reference/expressions.md#in) 매개 변수만 사용하므로, 인자는 정상적인 순서(왼쪽에서 오른쪽으로)로 전달됩니다. 선택적 인자가 없습니다. `void` 연산은 `None`을 반환합니다.
- IDL 어트리뷰트는 인스턴스 어트리뷰트에 매핑됩니다. 파이썬 용 OMG IDL 언어 매핑과의 호환성을 위해, 접근자 메서드 `_get_foo()`와 `_set_foo()`를 통해 어트리뷰트 `foo`에 액세스할 수도 있습니다. `readonly` 어트리뷰트는 변경하지 않아야 합니다; 실행 시간에 강제되지는 않습니다.
- `short int`, `unsigned int`, `unsigned long long` 및 `boolean` 형은 모두 파이썬 정수 객체에 매핑됩니다.
- `DOMString` 형은 파이썬 문자열에 매핑됩니다. `xml.dom.minidom`은 바이트열이나 문자열을 모두 지원하지만, 보통은 문자열을 만듭니다. W3C의 DOM 명세에서 IDL `null` 값을 갖는 것이 허용되는 곳에서는 `DOMString` 형의 값이 `None`일 수도 있습니다.
- `const` 선언은 해당 스코프에 있는 변수에 매핑됩니다 (예를 들어 `xml.dom.minidom.Node.PROCESSING_INSTRUCTION_NODE`); 변경되지 않아야 합니다.
- `DOMException`은 현재 `xml.dom.minidom`에서 지원되지 않습니다. 대신, `xml.dom.minidom`은 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")와 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError") 같은 표준 파이썬 예외를 사용합니다.
- [`NodeList`](xml.dom.md#xml.dom.NodeList "xml.dom.NodeList")와 [`NamedNodeMap`](xml.dom.md#xml.dom.NamedNodeMap "xml.dom.NamedNodeMap") 인터페이스에는 각각 두 개의 구현이 있으며, 이들은 추가 메서드와 연산을 제공합니다.

  [`childNodes`](xml.dom.md#xml.dom.Node.childNodes "xml.dom.Node.childNodes")는 [`list`](../builtins/stdtypes.md#list "list")의 서브 클래스이거나, 자식을 가질 수 없는 노드의 경우 [`tuple`](../builtins/stdtypes.md#tuple "tuple")의 서브 클래스입니다. 이터레이션, 이어 붙이기, 인덱싱, 슬라이싱을 지원합니다.

  [`attributes`](xml.dom.md#xml.dom.Node.attributes "xml.dom.Node.attributes")는 `len()`, [`in`](../reference/expressions.md#in) 연산자, 이름이나 `(namespaceURI, localName)` 튜플에 의한 서브스크립션, 대입과 삭제, 그리고 메서드 `get()`, `keys()`, `keysNS()`, `values()`, `items()`, `itemsNS()`를 지원합니다. [`entities`](xml.dom.md#xml.dom.DocumentType.entities "xml.dom.DocumentType.entities")와 [`notations`](xml.dom.md#xml.dom.DocumentType.notations "xml.dom.DocumentType.notations")는 읽기 전용이며 `len()`과 이름에 의한 서브스크립션만 지원합니다.
- [`strictErrorChecking`](xml.dom.md#xml.dom.Document.strictErrorChecking "xml.dom.Document.strictErrorChecking")과 [`specified`](xml.dom.md#xml.dom.Attr.specified "xml.dom.Attr.specified")는 항상 `False`입니다.
- [`removeAttribute()`](xml.dom.md#xml.dom.Element.removeAttribute "xml.dom.Element.removeAttribute")와 [`removeAttributeNS()`](xml.dom.md#xml.dom.Element.removeAttributeNS "xml.dom.Element.removeAttributeNS")는 일치하는 어트리뷰트가 없으면 [`NotFoundErr`](xml.dom.md#xml.dom.NotFoundErr "xml.dom.NotFoundErr")를 발생시키지만, DOM은 이 경우 아무런 효과가 없다고 명시합니다.

다음 인터페이스는 `xml.dom.minidom`에 구현이 없습니다:

- `DOMTimeStamp`
- `EntityReference`

이들 대부분은 대부분의 DOM 사용자에게 일반적인 쓸모를 제공하지 않는 XML 문서의 정보를 반영합니다.

각주

[[1](#id1)]

XML 출력에 포함된 인코딩 이름은 적절한 표준을 준수해야 합니다. 예를 들어, XML 문서의 선언에서 “UTF-8”은 유효하지만, “UTF8”은 파이썬이 이를 인코딩 이름으로 받아들이더라도 유효하지 않습니다. <https://www.w3.org/TR/2006/REC-xml11-20060816/#NT-EncodingDecl> 과 <https://www.iana.org/assignments/character-sets/character-sets.xhtml> 을 참조하십시오.
