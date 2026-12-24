<!-- 원문: https://pandas.pydata.org/docs/development/contributing_documentation.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 문서에 기여하기

문서에 기여하면 pandas를 사용하는 모든 사람에게 도움이 됩니다. 문서 개선을 도와주시기를 권하며, 그러기 위해 pandas 전문가일 필요는 없습니다! 사실 전문가가 쓴 뒤에 오히려 나빠진 절도 있습니다. 문서에서 이해되지 않는 부분이 있다면, 알아낸 뒤에 해당 절을 갱신하는 것이 다음 사람을 돕는 훌륭한 방법입니다. pandas 문서에 관해 현재 열려 있는 이슈의 전체 목록은 [이슈 페이지](https://github.com/pandas-dev/pandas/issues?page=1&q=is%3Aopen+sort%3Aupdated-desc+label%3ADocs)에서 볼 수 있습니다.

문서:

- [pandas 문서에 관하여](#about-the-pandas-documentation)
- [pandas docstring 갱신하기](#updating-a-pandas-docstring)
- [pandas 문서를 빌드하는 방법](#how-to-build-the-pandas-documentation)

  - [요구 사항](#requirements)
  - [문서 빌드하기](#building-the-documentation)
  - [main 브랜치 문서 빌드하기](#building-main-branch-documentation)
- [변경 사항 미리 보기](#previewing-changes)

## [pandas 문서에 관하여](#id1)

문서는 평범한 영어로 쓰는 것과 거의 비슷한 **reStructuredText**로 작성되며 [Sphinx](https://www.sphinx-doc.org/en/master/)로 빌드됩니다. Sphinx 문서에는 훌륭한 [reST 소개](https://www.sphinx-doc.org/en/master/usage/restructuredtext/basics.html)가 있습니다. 문서를 더 복잡하게 변경하려면 Sphinx 문서도 살펴보세요.

문서에 관해 알아 두어야 할 다른 중요한 사항은 다음과 같습니다.

- pandas 문서는 코드 자체에 있는 docstring과 이 `doc/` 폴더에 있는 문서의 두 부분으로 이루어집니다.

  docstring은 개별 함수의 사용법을 명확하게 설명하고, 이 폴더의 문서는 주제별 튜토리얼 같은 개요와 그 밖의 정보(새로운 기능, 설치 등)로 이루어집니다.
- docstring은 **Numpy Docstring Standard**에 기반한 pandas 규칙을 따릅니다. 올바른 docstring을 작성하는 자세한 방법은 [pandas docstring 가이드](contributing_docstring.md#docstring)를 따르세요.

  - [pandas docstring 가이드](contributing_docstring.md)
- 튜토리얼은 [IPython 지시문](https://matplotlib.org/sampledoc/ipython_directive.html) Sphinx 확장을 많이 사용합니다. 이 지시문을 사용하면 문서를 빌드하는 동안 실행될 코드를 문서에 넣을 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  .. ipython:: python

      x = 2
      x**3
  ```

  위 코드는 다음과 같이 렌더링됩니다:

  ```python
  In [1]: x = 2

  In [2]: x**3
  Out[2]: 8
  ```

  문서의 거의 모든 코드 예제는 문서를 빌드하는 동안 실행되고 출력이 저장됩니다. 이 방식 덕분에 코드 예제가 항상 최신 상태이지만 문서 빌드는 조금 더 복잡해집니다.
- `doc/source/reference`에 있는 API 문서 파일에는 docstring에서 자동 생성한 문서가 들어 있습니다. 클래스의 경우 어떤 메서드와 어트리뷰트의 페이지를 자동 생성할지 제어하는 데 몇 가지 미묘한 점이 있습니다.

  클래스용 autosummary 템플릿이 두 개 있습니다.

  1. `_templates/autosummary/class.rst`. 클래스의 모든 공개 메서드와 어트리뷰트에 대해 페이지를 자동 생성하려면 이것을 사용하세요. numpydoc이 렌더링된 클래스 문서에 `Attributes`와 `Methods` 절을 자동으로 추가합니다. 예는 `DataFrame`을 참고하세요.
  2. `_templates/autosummary/class_without_autosummary`. 페이지를 자동 생성할 메서드와 어트리뷰트의 일부만 고르려면 이것을 사용하세요. 이 템플릿을 사용할 때는 클래스 docstring에 `Attributes`와 `Methods` 절을 포함해야 합니다. 예는 `CategoricalIndex`를 참고하세요.

  모든 메서드는 `doc/source/reference`에 있는 문서 파일 중 하나의 `toctree`에 포함되어야 합니다. 그렇지 않으면 Sphinx가 경고를 내보냅니다.

표준 numpydoc 검사와 pandas 전용 규칙을 모두 포함하는 docstring 검증은 Sphinx 문서를 빌드하는 동안 `doc/source/conf.py`의 `numpydoc_validation_checks`를 통해 자동으로 적용됩니다.

## [pandas docstring 갱신하기](#id2)

함수나 메서드 하나의 docstring을 개선할 때 꼭 전체 문서를 빌드할 필요는 없습니다(다음 절을 참고하세요). 한 페이지짜리 문서를 빌드해서 표준 numpydoc 검사와 pandas 전용 규칙(GL04, PD01, SA05, EX04)을 모두 포함해 docstring 하나를 검증할 수 있습니다:

```python
python doc/make.py --warnings-are-errors --no-browser --single pandas.DataFrame.mean
```

docstring의 서식을 지정하는 방법에 관한 자세한 가이드는 [pandas docstring 가이드](contributing_docstring.md#docstring)를 확인하세요.

docstring의 예(‘doctest’)는 제시된 출력을 결정론적으로 반환하고 사용자가 복사해 실행할 수 있는 유효한 Python 코드여야 합니다. 이는 위 스크립트로 확인할 수 있으며 GitHub Actions에서도 테스트합니다. 실패하는 doctest는 PR 병합을 막습니다. doctest를 통과하게 하는 팁과 요령은 docstring 가이드의 [예](contributing_docstring.md#docstring-examples) 절을 확인하세요.

docstring을 갱신하는 PR을 만들 때는 검증 스크립트의 출력을 github 댓글에 올리는 것이 좋습니다.

## [pandas 문서를 빌드하는 방법](#id3)

### [요구 사항](#id4)

먼저 pandas를 빌드할 수 있는 개발 환경이 필요합니다([개발 환경 만들기](contributing_environment.md#contributing-environment)에 관한 문서를 참고하세요).

### [문서 빌드하기](#id5)

그러면 문서는 어떻게 빌드할까요? 콘솔에서 로컬 `doc/` 디렉터리로 이동해 다음을 실행하세요:

```python
python make.py html
```

그러면 `doc/build/html/` 폴더에서 HTML 출력을 찾을 수 있습니다.

문서를 처음 빌드할 때는 모든 코드 예제를 실행하고 생성되는 모든 docstring 페이지를 빌드해야 하므로 시간이 꽤 걸립니다. 이후에 실행할 때는 sphinx가 수정된 페이지만 빌드하려고 합니다.

완전히 새로 빌드하려면 다음과 같이 하세요:

```python
python make.py clean
python make.py html
```

팁

`python make.py html`이 오류 상태로 종료되면 `python make.py html --num-jobs=1` 명령을 실행해 오류의 원인을 찾아보세요.

`make.py`에 문서의 한 절만 컴파일하도록 지시해 변경 사항을 확인하는 시간을 크게 줄일 수 있습니다.

```python
# omit autosummary and API section
python make.py clean
python make.py --no-api

# compile the docs with only a single section, relative to the "source" folder.
# For example, compiling only this guide (doc/source/development/contributing.rst)
python make.py clean
python make.py --single development/contributing.rst

# compile the reference docs for a single function
python make.py clean
python make.py --single pandas.DataFrame.join

# compile whatsnew and API section (to resolve links in the whatsnew)
python make.py clean
python make.py --whatsnew
```

비교하자면 전체 문서 빌드에는 15분이 걸릴 수 있지만 한 절은 15초면 될 수 있습니다. 변경한 부분만 처리하는 이후 빌드는 더 빠릅니다.

빌드는 문서 빌드 속도를 높이기 위해 컴퓨터에서 사용할 수 있는 코어 수를 자동으로 사용합니다. 다음과 같이 이를 재정의할 수 있습니다:

```python
python make.py html --num-jobs 4
```

방금 빌드한 전체 문서를 보려면 웹 브라우저에서 `doc/build/html/index.html` 파일을 여세요.

그러면 새롭게 개선된 자신의 문서를 보는 만족감을 얻을 것입니다!

### [main 브랜치 문서 빌드하기](#id6)

풀 리퀘스트가 pandas `main` 브랜치에 병합되면 GitHub Actions가 문서의 주요 부분도 빌드합니다. 이 문서는 [여기](https://pandas.pydata.org/docs/dev/)에 호스팅됩니다. [지속적 통합](contributing_codebase.md#contributing-ci) 절도 참고하세요.

## [변경 사항 미리 보기](#id7)

풀 리퀘스트를 제출하면 GitHub Actions가 자동으로 문서를 빌드합니다. 빌드된 사이트를 보려면 다음과 같이 하세요.

1. `CI / Web and docs` 검사가 완료될 때까지 기다립니다.
2. 그 옆의 `Details`를 클릭합니다.
3. `Artifacts` 드롭다운에서 `docs`나 `website`를 클릭해 사이트를 ZIP 파일로 내려받습니다.
