<!-- 원문: https://pip.pypa.io/en/stable/ux-research-design/research-results/pip-search.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip search

## 문제

기본적으로 `pip search`는 명령줄에서 PyPI.org의 패키지를 검색합니다. 그러나 팀은 이 명령이 그다지 유용하지 않고 PyPI의 자원을 너무 많이 사용한다고 생각하여 [제거를 고려하고 있습니다](https://github.com/pypa/pip/issues/5216)(남용/과다 사용 때문에 [PyPI XMLRPC 검색은 비활성화되었습니다](https://status.python.org/incidents/grk0k7sz6zkp)).

[권장 사항으로 건너뛰기](#recommendations)

## 연구

PyPI XMLRPC 검색이 비활성화되기 전에 다음을 수행했습니다.

- “기능 구매하기” 설문 조사를 통해 pip search에 대한 피드백을 모았습니다
- pip search에 관한 설문 조사를 따로 게시해 사용자에게 다음을 물었습니다.

  - 현재 pip search를 사용하는 방식
  - pip search 결과를 얼마나 유용하게 여기는지
  - pip search 결과를 얼마나 명확하게 여기는지
  - pip가 어디를 검색할 것으로 기대하는지(예: PyPI 또는 비공개 인덱스)
  - 프로젝트 이름 *외에* pip가 어떤 데이터를 검색해야 하는지
  - pip search에 어떤 변경이나 추가를 하고 싶은지

## 결과

기능 구매하기 설문 조사에 총 1070개의 응답을 받았으며, 541명(50.4%)의 응답자가 “pypi.org에서 패키지 검색”을 상위 10개 기능에 선택했습니다.

그러나 검색은 다음 기능보다 순위가 낮았습니다.

1. 사용자 입력 없이 pip 실행(예: CI에서) *718*
2. 설치된 모든 패키지에 관한 정보 표시 *707*
3. 설치된 패키지 하나에 관한 정보 표시 *596*

pip search 설문 조사에는 302개의 응답을 받았으며, 302명 중 62명(20.5%)은 이 명령이 있는지 몰랐거나, 사용한 적이 없거나, “드물게” 사용한다고 답했습니다.

pip search를 사용하는 나머지 약 80%의 응답자는 다음과 같은 용도로 사용한다는 것을 알게 되었습니다.

- 설치할 알맞은/새로운/대체 패키지 찾기/검색하기:

  - 패키지 이름 확인(올바른 철자인지 확인)
  - 기능 평가(패키지의 설명 확인)
  - 존재 여부 확인(그런 패키지가 있는지 확인)
- 패키지의 최신 버전 검색(버전 확인)
- 패키지 라이브러리와 새 모듈 찾기

일반적으로 pip search는 다음과 같이 평가됩니다.

- 유용하지 않다기보다 유용함
- 명확하지 않다기보다 명확함

pip가 패키지 이름 *외의* 항목을 검색해야 하는지 물었을 때, 응답자들은 패키지 설명을 검색해 달라고 가장 많이 요청했습니다.

![흔한 검색어의 워드 클라우드](https://i.imgur.com/lxS2TG6.png)

일부 사용자는 플래그/옵션을 전달하는 등의 방법으로 검색을 구성할 수 있으면 좋겠다고도 언급했습니다.

pip search를 어떻게 개선하겠느냐고 물었을 때 사용자들은 다음을 개선하겠다고 말했습니다.

**1. 검색 방법:**

- 퍼지 검색과 대소문자를 구분하지 않는 검색을 지원해야 함
- 사용자가 설명, 이름, 태그로 필터링/정렬할 수 있어야 함

**2. 검색 결과:**

- 관련성: 결과에 정확히 일치하는 항목과 가장 비슷한 항목이 모두 표시되어야 함
- 순서/범주: 결과의 항목이 다운로드 수가 많은 순(인기도), 개발 상태(마지막 업데이트/최신 버전) 등 특정 순서로 표시되어야 함
- 검색 결과의 수가 제한되어야 함

**3. 사용자 인터페이스:**

- 패키지를 pypi 페이지로 링크
- 더 명확하도록 색상 구분/체계 사용
- 강조 표시하거나 다른 색을 사용해 정확히 일치하는 검색 결과를 다른 결과와 구별
- 버전 호환성 표시

## 권장 사항

### 사용 중단 전략

[PyPI](https://pypi.org/pypi) 검색 API가 기술적인 이유와 지속 가능성 때문에 현재 비활성화되어 있으므로(2021년 1월 1일 기준), pip 팀이 이 명령을 사용하는 사용자에게 명확한 오류 메시지를 표시할 것을 권장합니다.

```python
The PyPI search API has been disabled due to unmanageable load.
To search PyPI, open your browser to search for packages at https://pypi.org
Alternatively, you can search a different index using the --index command.
```

장기적으로는 pip search가 다시 동작할 수 있도록 **PyPI 팀이 검색 결과를 제공하는 대체 방법(예: 캐싱)을 조사할 것을 권장합니다**. 이 권장 사항은 많은 pip 사용자가 이 기능을 유용하게 여긴다는 연구 결과로 뒷받침됩니다.

이것이 불가능하다면 pip 팀은 사용자에게 대신 무엇을 사용해야 하는지 알려 주는 명확한 안내를 만들어야 합니다. (흔한 사용자 흐름을 바탕으로 한) 몇 가지 제안은 아래와 같습니다.

#### 태그와 키워드로 새 패키지 찾기

이는 `pip search`에 기대하는 가장 일반적인 기능이며, 사용 중단 뒤에 대체하기 가장 어려울 것입니다.

위에서 언급했듯이 pip CLI는 사용자가 `pip search`를 입력할 때 나타나는 전체 트레이스 오류 메시지를 가능한 한 빨리 숨겨야 합니다. 대신 pip는 <https://pypi.org>로 가는 직접 링크를 제공하여 (브라우저에서) 웹사이트 자체의 검색 인덱스를 사용하도록 권하는 메시지를 표시해야 합니다. 또한 pip는 대체 인덱스를 사용하는 방법에 관한 짧은 힌트를 제공해야 합니다.

```python
$ pip search pytest

The PyPI search API has been disabled due to unmanageable load.

Please open your browser to search for packages at https://pypi.org

Alternatively, you can use a different index using the --index command.

   pip search pytest --index <URL>
```

또한 pip 팀은 중앙 집중식 서비스에 강하게 의존하지 않고 동작하는, PyPI 검색 API의 대안을 구현할 수 있습니다. `apt`와 `yum` 같은 다른 배포 시스템과 비슷하게, 사용자가 선택하는(opt-in) 워크플로로 모든 패키지 이름의 메타데이터를 사용자의 머신에 다운로드할 수 있습니다.

```python
$ pip search pytest
Using pip search on the command line requires you to download the index first.
Alternatively, you can open your browser to search for packages at https://pypi.org

Download the index to /System/Library/Frameworks/Python.framework/
Versions/2.7/Resources/Python.app/Contents/MacOS/search.db? (y/n) y
......... done!

<results>

$ pip search pytest
<results>
```

이는 더 많은 엔지니어링 시간이 필요한 더 복잡한 경로이지만, 명령줄 사용자에게 이전의 `pip search` 명령과 비슷한 기능을 제공하는 것을 목표로 할 수 있습니다. 로컬 인덱스가 얼마나 오래되었는지 확인하고 오래되어 가면 경고를 표시할 수도 있습니다.

#### 패키지의 최신 버전 확인하기

사용자는 특정 패키지의 버전을 찾거나 확인하기 위해서도 `pip search` 명령을 사용합니다.

이를 대체하기 위해 pip 팀은 다음 중 하나를 할 수 있습니다.

1. `pip show` 기능을 확장해 알려진 패키지의 최신 버전을 포함하기
2. 현재 의존성 트리를 검사해 (구성된 인덱스의 최신 버전과 비교해) 오래된 패키지를 출력하는 `pip outdated` 명령 만들기.

### UX 개선 사항

pip search를 계속 지원하는 것이 가능하다면 다음 UX 개선을 강력히 권장합니다.

- [퍼지 검색](https://en.wikipedia.org/wiki/Approximate_string_matching) 지원을 추가하거나 대체/관련 검색어 제안하기
- 대소문자를 구분하지 않는 검색 지원 추가하기
- 패키지의 설명을 바탕으로 검색하기
- (적절한 경우) 검색 결과를 패키지의 PyPI 페이지로 링크하기

팀은 (위에서 자세히 설명한) 다른 사용자 피드백도 사안별로 고려해야 합니다.
