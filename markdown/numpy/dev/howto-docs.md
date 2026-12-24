<!-- 원문: https://numpy.org/doc/stable/dev/howto-docs.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 문서에 기여하는 방법

이 가이드는 무엇을 기여할지 결정하고 그것을 공식 NumPy 문서에 제출하는 방법을 아는 데 도움을 줍니다.

## 문서 팀 회의

NumPy 커뮤니티는 문서를 개선한다는 확고한 목표를 세웠습니다. Zoom에서 정기적으로 문서 회의를 열며(날짜는 [numpy-discussion 메일링 리스트](https://mail.python.org/mailman/listinfo/numpy-discussion)에서 공지), 누구나 환영합니다. 질문이 있거나 첫 단계를 안내해 줄 사람이 필요하면 연락하세요. 기꺼이 도와드리겠습니다. 회의록은 [hackmd.io에서](https://hackmd.io/oB_boakvRqKR-_2jRV-Qjg) 작성하며 [NumPy Archive 저장소](https://github.com/numpy/archive)에 보관합니다.

## 필요한 것

[NumPy 문서](../index.md#numpy-docs-mainpage)는 세부 사항을 다룹니다. API 레퍼런스 문서는 문서를 [빌드할](howto_build_docs.md#howto-build-docs) 때 코드의 [docstring](https://www.python.org/dev/peps/pep-0257/)에서 직접 생성됩니다. 사용자에게 노출되는 각 함수와 클래스에 대한 레퍼런스 문서는 거의 완전하지만, 일부에는 사용 예제가 부족합니다.

우리에게 부족한 것은 튜토리얼, 하우투, 설명처럼 범위가 더 넓은 문서입니다. 결함을 보고하는 것도 기여하는 방법입니다. 여기서는 두 가지를 모두 다룹니다.

## 수정 기여하기

우리는 문서 결함에 대해 듣고 고치기를 간절히 바랍니다. 그러나 가장 큰 문제를 해결하기 위해 일부 버그 보고는 미루거나 지나치게 됩니다. 다음은 다루기에 가장 좋은 결함입니다.

가장 높은 우선순위는 **기술적 부정확성**입니다. 매개변수가 누락된 docstring, 함수/매개변수/메서드에 대한 잘못된 설명 등이 여기에 해당합니다. 깨진 링크 같은 다른 “구조적” 결함도 우선순위를 가집니다. 이러한 수정은 모두 확인하고 적용하기 쉽습니다. 방법을 안다면 수정 내용으로 [풀 리퀘스트(PR)](https://numpy.org/devdocs/dev/index.html#devindex)를 제출할 수 있고, 그렇지 않다면 [이슈를 열어](https://github.com/numpy/numpy/issues) 주세요.

**오타와 철자 오류**는 우선순위가 더 낮습니다. 알려 주시면 환영하지만 바로 고치지 못할 수 있습니다. 이 역시 풀 리퀘스트나 이슈로 처리할 수 있습니다.

명백한 **문구** 실수(“not”을 빠뜨린 것처럼)는 오타 범주에 속하지만, 문법을 위한 것이라도 그 밖의 문구 변경은 판단이 필요하므로 기준이 더 높습니다. 먼저 수정 내용을 이슈로 제시해 반응을 살펴보세요.

C 확장 모듈에 정의된 numpy.ndarray.transpose, numpy.array 등의 일부 함수/객체는 docstring이 [_add_newdocs.py](https://github.com/numpy/numpy/blob/main/numpy/_core/_add_newdocs.py)에 따로 정의되어 있습니다.

## 새 페이지 기여하기

문서를 사용하면서 느끼는 불만이 무엇을 고쳐야 하는지 알려 주는 가장 좋은 안내입니다.

누락된 문서를 작성하면 오픈 소스의 최전선에 합류하는 것이지만, 무엇이 누락되었는지 알려 주는 것만으로도 의미 있는 기여입니다. 문서를 작성하고 싶다면 [메일링 리스트](https://mail.python.org/mailman/listinfo/numpy-discussion)에 생각을 공유해 추가 아이디어와 피드백을 받으세요. 빠진 부분을 알리고 싶다면 [이슈를 여세요](https://github.com/numpy/numpy/issues). 예시는 [이 이슈](https://github.com/numpy/numpy/issues/15760)를 참고하세요.

주제를 찾고 있다면, 문서에 대한 공식 로드맵은 *NumPy 개선 제안(NEP)*인 NEP44입니다. 이 문서는 문서에 도움이 필요한 영역을 식별하고, [Jupyter 노트북](#numpy-tutorials)을 포함해 우리가 보고 싶은 여러 추가 사항을 나열합니다.

### 문서 프레임워크

유용한 문서를 작성하는 공식이 있으며, 네 가지 공식이 거의 모든 것을 다룹니다. 공식이 네 가지인 이유는 문서의 범주가 `tutorial`, `how-to guide`, `explanation`, `reference` 네 가지이기 때문입니다. 문서가 이렇게 나뉜다는 통찰은 Daniele Procida와 [Diátaxis Framework](https://diataxis.fr/)에서 나온 것입니다. 문서를 시작하거나 제안할 때는 이 중 어떤 유형이 될지 염두에 두세요.

### NumPy 튜토리얼

NumPy 소스 트리의 일부인 문서 외에도 [NumPy Tutorials](https://numpy.org/numpy-tutorials) 페이지에 Jupyter Notebook 형식의 콘텐츠를 제출할 수 있습니다. 이 튜토리얼과 교육 자료 모음은 자습과 수업 모두를 위해 NumPy 프로젝트가 고품질 자료를 제공하려는 것입니다. 이 자료는 별도의 GitHub 저장소인 [numpy-tutorials](https://github.com/numpy/numpy-tutorials)에서 개발되며, 여기서 기존 노트북을 확인하거나, 이슈를 열어 새 주제를 제안하거나, 자신의 튜토리얼을 풀 리퀘스트로 제출할 수 있습니다.

### 기여에 대한 추가 정보

영어가 모국어가 아니거나 대략적인 초안만 만들 수 있더라도 걱정하지 마세요. 오픈 소스는 커뮤니티의 노력입니다. 최선을 다하세요. 문제를 고치는 것은 우리가 돕겠습니다.

이미지와 실제 데이터는 글을 더 매력적이고 강력하게 만들지만, 사용하는 자료의 라이선스가 적절하고 이용할 수 있는지 확인하세요. 여기서도 그림에 대한 대략적인 아이디어라도 다른 사람이 다듬을 수 있습니다.

현재 NumPy가 허용하는 데이터 형식은 pandas, SciPy, Matplotlib 같은 다른 Python 과학 라이브러리에서도 사용하는 형식뿐입니다. 더 많은 형식을 허용하는 패키지를 개발하고 있으며, 자세한 내용은 문의하세요.

NumPy 문서는 소스 코드 트리에 보관됩니다. 문서를 문서 모음에 넣으려면 트리를 내려받아 [빌드하고](howto_build_docs.md#howto-build-docs) 풀 리퀘스트를 제출해야 합니다. GitHub와 풀 리퀘스트가 처음이라면 [기여자 가이드](index.md#devindex)를 확인하세요.

우리의 마크업 언어는 Markdown보다 더 정교한 reStructuredText(rST)입니다. 많은 Python 프로젝트가 프로젝트 문서를 빌드하고 연결하는 데 사용하는 도구인 Sphinx는 rST를 HTML과 다른 형식으로 변환합니다. rST에 대한 자세한 내용은 [빠른 reStructuredText 가이드](https://docutils.sourceforge.io/docs/user/rst/quickref.html)나 [reStructuredText 입문서](https://www.sphinx-doc.org/en/master/usage/restructuredtext/basics.html)를 참고하세요.

## 간접적으로 기여하기

NumPy 문서에 유용하게 추가할 수 있는 외부 자료를 발견하면 [이슈를 열어](https://github.com/numpy/numpy/issues) 알려 주세요.

NumPy에 기여하기 위해 꼭 여기에 기여해야 하는 것은 아닙니다. 블로그에 튜토리얼을 쓰거나, YouTube 동영상을 만들거나, Stack Overflow와 다른 사이트에서 질문에 답했다면 이미 기여한 것입니다.

## 문서 스타일

### 사용자 문서

- 일반적으로 사용자 가이드에는 [Google 개발자 문서 스타일 가이드](https://developers.google.com/style)를 따릅니다.
- 다음과 같은 경우에는 NumPy 스타일을 적용합니다.

  - Google에 지침이 없는 경우, 또는
  - Google 스타일을 사용하지 않는 것을 선호하는 경우

  현재 규칙은 다음과 같습니다.

  - [`numpy.indices`](https://numpy.org/doc/2.5/reference/generated/numpy.indices.html#numpy.indices "(numpyref에서)")의 선례를 따라 *index*의 복수형으로 [indexes](https://developers.google.com/style/word-list#letter-i)가 아니라 *indices*를 사용합니다.
  - 일관성을 위해 *matrix*의 복수형도 *matrices*로 씁니다.
- NumPy나 Google 규칙에서 충분히 다루지 않는 문법 문제는 최신판 [Chicago Manual of Style](https://en.wikipedia.org/wiki/The_Chicago_Manual_of_Style)의 “Grammar and Usage” 절에 따라 결정합니다.
- NumPy 스타일 규칙에 추가해야 할 사례를 [알려](https://github.com/numpy/numpy/issues) 주시면 환영합니다.

### Docstrings

[Sphinx](https://www.sphinx-doc.org/)를 NumPy 규칙과 함께 사용할 때는 docstring이 올바르게 처리되도록 `numpydoc` 확장을 사용해야 합니다. 예를 들어 Sphinx는 docstring에서 `Parameters` 절을 추출해 필드 목록으로 변환합니다. 또한 `numpydoc`을 사용하면, sphinx가 docstring에서 볼 것으로 예상하지 않는 절 머리글(예: `-------------`) 같은 NumPy docstring 규칙을 일반 Sphinx가 만났을 때 발생하는 reStructuredText 오류도 피할 수 있습니다.

다음에서 구할 수 있습니다.

- [PyPI의 numpydoc](https://pypi.python.org/pypi/numpydoc)
- [GitHub의 numpydoc](https://github.com/numpy/numpydoc/)

NumPy 내부의 문서에서는 예제의 시작 부분에 `import numpy as np`를 쓸 필요가 없다는 점에 유의하세요.

예제에 나온 대로 `numpydoc` 서식 표준을 사용하세요.

### C/C++ 코드 문서화하기

NumPy는 [Doxygen](https://www.doxygen.nl/index.html)을 사용해 특별한 형식의 C/C++ 주석 블록을 파싱합니다. 그러면 XML 파일이 생성되고, [Breathe](https://breathe.readthedocs.io/en/latest/)가 이를 RST로 변환하며, 이 RST를 Sphinx가 사용합니다.

**문서화 과정을 완료하는 데는 세 단계가 필요합니다**:

#### 1. 주석 블록 작성하기

아직 따라야 할 주석 스타일이 정해져 있지는 않지만, 색인되지 않은 현재의 기존 주석 블록과 비슷하기 때문에 다른 스타일보다 Javadoc이 더 선호됩니다.

참고

[“코드 문서화하기”](https://www.doxygen.nl/manual/docblocks.html)를 참고하세요.

**Javadoc 스타일은 다음과 같습니다**:

```python
/**
 * This a simple brief.
 *
 * And the details goes here.
 * Multi lines are welcome.
 *
 * @param  num  leave a comment for parameter num.
 * @param  str  leave a comment for the second parameter.
 * @return      leave a comment for the returned value.
 */
int doxy_javadoc_example(int num, const char *str);
```

**그리고 다음과 같이 렌더링됩니다**:

**줄 주석에는 슬래시 세 개를 사용할 수 있습니다. 예를 들면 다음과 같습니다**:

```python
/**
 *  Template to represent limbo numbers.
 *
 *  Specializations for integer types that are part of nowhere.
 *  It doesn't support with any real types.
 *
 *  @param Tp Type of the integer. Required to be an integer type.
 *  @param N  Number of elements.
*/
template<typename Tp, std::size_t N>
class DoxyLimbo {
 public:
    /// Default constructor. Initialize nothing.
    DoxyLimbo();
    /// Set Default behavior for copy the limbo.
    DoxyLimbo(const DoxyLimbo<Tp, N> &l);
    /// Returns the raw data for the limbo.
    const Tp *data();
 protected:
    Tp p_data[N]; ///< Example for inline comment.
};
```

**그리고 다음과 같이 렌더링됩니다**:

##### 자주 쓰는 Doxygen 태그는 다음과 같습니다.

참고

더 많은 태그/명령은 <https://www.doxygen.nl/manual/commands.html> 을 참고하세요.

`@brief`

간단한 설명 역할을 하는 단락을 시작합니다. doxygen 설정에서 [JAVADOC_AUTOBRIEF](https://www.doxygen.nl/manual/config.html#cfg_javadoc_autobrief) 옵션이 활성화되어 있으므로 기본적으로 문서 블록의 첫 번째 문장이 자동으로 간단한 설명으로 취급됩니다.

`@details`

`@brief`가 간단한 설명을 시작하는 것처럼 `@details`는 자세한 설명을 시작합니다. 새 단락(빈 줄)을 시작할 수도 있으며, 그러면 `@details` 명령은 필요하지 않습니다.

`@param`

이름이 <parameter-name>인 함수 매개변수에 대한 매개변수 설명을 시작하며, 그 뒤에 매개변수의 설명이 옵니다. 매개변수가 존재하는지 확인하며, 이 매개변수(또는 다른 매개변수)의 문서가 누락되었거나 함수 선언 또는 정의에 없으면 경고가 표시됩니다.

`@return`

함수의 반환 값 설명을 시작합니다. 인접한 여러 `@return` 명령은 하나의 단락으로 합쳐집니다. `@return` 설명은 빈 줄이나 다른 절 구분 명령을 만나면 끝납니다.

`@code/@endcode`

코드 블록을 시작/종료합니다. 코드 블록은 일반 텍스트와 다르게 취급되며 소스 코드로 해석됩니다.

`@rst/@endrst`

reST 마크업 블록을 시작/종료합니다.

##### 예

**다음 예제를 살펴보세요**:

```python
/**
 * A comment block contains reST markup.
 * @rst
 * .. note::
 *
 *   Thanks to Breathe_, we were able to bring it to Doxygen_
 *
 * Some code example::
 *
 *   int example(int x) {
 *       return x * 2;
 *   }
 * @endrst
 */
void doxy_reST_example(void);
```

**그리고 다음과 같이 렌더링됩니다**:

#### 2. Doxygen에 입력하기

모든 헤더 파일이 자동으로 수집되지는 않습니다. 원하는 C/C++ 헤더 경로를 Doxygen의 하위 설정 파일에 추가해야 합니다.

하위 설정 파일은 고유한 이름 `.doxyfile`을 가지며, 보통 문서화된 헤더가 있는 디렉터리 근처에서 찾을 수 있습니다. 추가하려는 헤더에 가까운(깊이 2) 경로에 설정 파일이 없다면 새 설정 파일을 만들어야 합니다.

하위 설정 파일에는 [Doxygen](https://www.doxygen.nl/index.html) [설정 옵션](https://www.doxygen.nl/manual/config.html)을 무엇이든 넣을 수 있지만, 설정 옵션을 재정의하거나 다시 초기화하지 말고 연결 연산자 “+=”만 사용하세요. 예를 들면 다음과 같습니다:

```python
# to specify certain headers
INPUT += @CUR_DIR/header1.h \
         @CUR_DIR/header2.h
# to add all headers in certain path
INPUT += @CUR_DIR/to/headers
# to define certain macros
PREDEFINED += C_MACRO(X)=X
# to enable certain branches
PREDEFINED += NPY_HAVE_FEATURE \
              NPY_HAVE_FEATURE2
```

참고

@CUR_DIR은 하위 설정 파일의 현재 디렉터리 경로를 반환하는 템플릿 상수입니다.

#### 3. 포함 지시문

[Breathe](https://breathe.readthedocs.io/en/latest/)는 [Doxygen](https://www.doxygen.nl/index.html)이 생성한 문서를 reST 파일로 변환할 수 있는 다양한 사용자 정의 지시문을 제공합니다.

참고

자세한 정보는 “[지시문과 설정 변수](https://breathe.readthedocs.io/en/latest/directives.html)”를 확인하세요.

##### 자주 쓰는 지시문은 다음과 같습니다.

`doxygenfunction`

이 지시문은 단일 함수에 대한 적절한 출력을 생성합니다. 함수 이름은 프로젝트 안에서 고유해야 합니다.

```python
.. doxygenfunction:: <function name>
    :outline:
    :no-link:
```

실제 동작은 [예제](https://breathe.readthedocs.io/en/latest/function.html#function-example)에서 확인하세요.

`doxygenclass`

이 지시문은 단일 클래스에 대한 적절한 출력을 생성합니다. 표준 project, path, outline, no-link 옵션과 함께 추가로 members, protected-members, private-members, undoc-members, membergroups, members-only 옵션을 받습니다.

```python
.. doxygenclass:: <class name>
   :members: [...]
   :protected-members:
   :private-members:
   :undoc-members:
   :membergroups: ...
   :members-only:
   :outline:
   :no-link:
```

자세한 내용과 실제 동작은 [doxygenclass 문서](https://breathe.readthedocs.io/en/latest/class.html#class-example)를 확인하세요.

`doxygennamespace`

이 지시문은 네임스페이스의 내용에 대한 적절한 출력을 생성합니다. 표준 project, path, outline, no-link 옵션과 함께 추가로 content-only, members, protected-members, private-members, undoc-members 옵션을 받습니다. 중첩된 네임스페이스를 참조하려면 전체 네임스페이스 경로를 제공해야 합니다. 예를 들어 foo 네임스페이스 안의 bar 네임스페이스는 foo::bar입니다.

```python
.. doxygennamespace:: <namespace>
   :content-only:
   :outline:
   :members:
   :protected-members:
   :private-members:
   :undoc-members:
   :no-link:
```

자세한 내용과 실제 동작은 [doxygennamespace 문서](https://breathe.readthedocs.io/en/latest/namespace.html#namespace-example)를 확인하세요.

`doxygengroup`

이 지시문은 doxygen 그룹의 내용에 대한 적절한 출력을 생성합니다. doxygen 그룹은 doxygen [그룹화 문서](https://www.doxygen.nl/manual/grouping.html)에서 다루는 대로 소스 주석에서 특정 doxygen 마크업으로 선언할 수 있습니다.

표준 project, path, outline, no-link 옵션과 함께 추가로 content-only, members, protected-members, private-members, undoc-members 옵션을 받습니다.

```python
.. doxygengroup:: <group name>
   :content-only:
   :outline:
   :members:
   :protected-members:
   :private-members:
   :undoc-members:
   :no-link:
   :inner:
```

자세한 내용과 실제 동작은 [doxygengroup 문서](https://breathe.readthedocs.io/en/latest/group.html#group-example)를 확인하세요.

### legacy 지시문

함수, 모듈, API가 *레거시* 모드라면, 즉 하위 호환성을 위해 유지되지만 새 코드에서 사용하는 것은 권장되지 않는다면 `.. legacy::` 지시문을 사용할 수 있습니다.

기본적으로 인수 없이 사용하면 legacy 지시문은 다음 출력을 생성합니다.

레거시

이 서브모듈은 레거시로 간주되며 더 이상 업데이트되지 않습니다. 향후 NumPy 버전에서 제거될 수도 있습니다.

이전 API를 대체하는 새 API와 같은 사용자 정의 메시지도 추가하는 것을 강력히 권장합니다:

```python
.. legacy::

   For more details, see :ref:`distutils-status-migration`.
```

이 메시지는 기본 메시지에 덧붙여지며 다음 출력을 만듭니다.

레거시

이 서브모듈은 레거시로 간주되며 더 이상 업데이트되지 않습니다. 향후 NumPy 버전에서 제거될 수도 있습니다. 자세한 내용은 [numpy.distutils의 상태와 마이그레이션 조언](../reference/distutils_status_migration.md#distutils-status-migration)을 참고하세요.

마지막으로 *서브모듈* 대신 함수, 메서드(또는 임의의 사용자 정의 객체)를 언급하고 싶다면 선택적 인수를 사용할 수 있습니다:

```python
.. legacy:: function
```

그러면 다음 출력이 만들어집니다.

레거시

이 함수는 레거시로 간주되며 더 이상 업데이트되지 않습니다. 향후 NumPy 버전에서 제거될 수도 있습니다.

## 문서 작성에 관한 읽을거리

- 테크니컬 라이터의 대표적인 조직인 [Write the Docs](https://www.writethedocs.org/)는 콘퍼런스를 열고, 학습 자료를 호스팅하며, Slack 채널을 운영합니다.
- “모든 엔지니어는 작가이기도 하다”라고 Google의 [테크니컬 라이팅 자료 모음](https://developers.google.com/tech-writing)은 말합니다. 여기에는 개발자를 위한 문서 계획 및 작성 무료 온라인 강좌가 포함되어 있습니다.
- [Software Carpentry의](https://software-carpentry.org/lessons) 사명은 연구자에게 소프트웨어를 가르치는 것입니다. 웹사이트는 교육 과정을 호스팅하는 것 외에도 아이디어를 효과적으로 제시하는 방법을 설명합니다.
