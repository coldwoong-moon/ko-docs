<!-- 원문: https://pip.pypa.io/en/stable/development/architecture/package-finding.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 파일 찾기와 선택하기(`index`와 `PackageFinder`)

pip의 `pip._internal.index` 하위 패키지는 프로젝트에 대한 요구 사항이 주어졌을 때 어떤 파일을 어디에서 다운로드할지 결정하는 일을 담당합니다. 이 패키지의 기능은 대부분 패키지의 `PackageFinder` 클래스를 통해 공개되고 조율됩니다.

## 개요

요구 사항이 주어졌을 때 pip가 패키지에 대해 다운로드할 파일을 고르는 과정을 대략 설명하면 다음과 같습니다.

1. 프로젝트 패키지 파일이 들어 있는 여러 네트워크 위치와 파일 시스템 위치를 모읍니다. 이 위치는 예를 들어 pip의 [--index-url](../../cli/pip_install.md#install-index-url) 설정(기본값은 <https://pypi.org/simple/> )과 구성된 모든 [--extra-index-url](../../cli/pip_install.md#install-extra-index-url) 위치에서 도출됩니다. 각 프로젝트 페이지 URL은 “Simple Repository API”인 [PEP 503](https://www.python.org/dev/peps/pep-0503/)에 정의된 대로 앵커 링크로 이루어진 HTML 페이지입니다.
2. 각 프로젝트 페이지 URL에 대해 HTML을 가져와 앵커 링크를 파싱하고, 각 링크에서 `Link` 객체를 만듭니다. [LinkCollector](#link-collector-class) 클래스는 앞 단계와 네트워크를 통해 HTML을 가져오는 일을 모두 담당합니다.
3. [LinkEvaluator](#link-evaluator-class) 클래스를 사용해 최소한의 관련성이 있는 링크를 판별합니다. 이렇게 관련 있는 각 링크에 대해 `InstallationCandidate` 객체(즉 설치 후보)를 만듭니다.
4. ([CandidateEvaluator](#candidate-evaluator-class) 클래스를 사용해) `InstallationCandidate` 객체 모음을 “적용 가능한” 후보 모음으로 더 걸러 냅니다.
5. 적용 가능한 후보가 있으면 (다시 [CandidateEvaluator](#candidate-evaluator-class) 클래스를 사용해) 정렬하여 최선의 후보를 고릅니다.

이 절의 나머지 부분에서는 `index` 패키지 안의 일부 클래스를 다음 순서로 설명합니다.

- 주 클래스인 [PackageFinder](#package-finder-class) 클래스,
- [LinkCollector](#link-collector-class) 클래스,
- [LinkEvaluator](#link-evaluator-class) 클래스,
- [CandidateEvaluator](#candidate-evaluator-class) 클래스,
- [CandidatePreferences](#candidate-preferences-class) 클래스,
- [BestCandidateResult](#best-candidate-result-class) 클래스.

## `PackageFinder` 클래스

`PackageFinder` 클래스는 pip의 코드가 `index` 패키지와 상호 작용하는 주된 수단입니다. 여러 패키지 찾기 기능을 캡슐화하고 묶는 포괄적인 클래스입니다.

`PackageFinder` 클래스는 pip가 설치할 수 있는 패키지 버전을 네트워크와 파일 시스템에서 검색하는 일과, 사용자의 선호, 대상 Python 환경 등을 고려해 어떤 버전이 가장 선호되는지 결정하는 일을 담당합니다.

`PackageFinder` 클래스를 사용하는 pip 명령은 다음과 같습니다.

- [pip download](../../cli/pip_download.md#pip-download)
- [pip install](../../cli/pip_install.md#pip-install)
- [pip list](../../cli/pip_list.md#pip-list)
- [pip wheel](../../cli/pip_wheel.md#pip-wheel)

`PackageFinder` 클래스를 사용해야 하는 pip 명령은 일반적으로 pip 호출 전체에서 `PackageFinder`를 한 번만 인스턴스화합니다. 실제로 pip는 명령 옵션을 처음 파싱할 때 이 `PackageFinder` 인스턴스를 만듭니다.

[pip list](../../cli/pip_list.md#pip-list)를 제외하고, 위의 각 명령은 `RequirementCommand`를 상속하는 `Command` 클래스로 구현됩니다(예를 들어 [pip download](../../cli/pip_download.md#pip-download)는 `DownloadCommand`로 구현됩니다). `PackageFinder` 인스턴스는 `RequirementCommand` 클래스의 `_build_package_finder()` 메서드를 호출해 만듭니다. 반면 `pip list`는 `ListCommand` 클래스의 `_build_package_finder()`를 호출해 `PackageFinder` 인스턴스를 생성합니다. (이 차이는 단순히 역사적인 것이며 실제로는 필요하지 않을 수도 있습니다.)

이 명령들은 각각 pip의 “자체 점검”(즉 pip 업그레이드가 있는지 확인하는 것)에도 `PackageFinder` 클래스를 사용합니다. 이 경우 `PackageFinder` 인스턴스는 `self_outdated_check.py` 모듈의 `pip_self_version_check()` 함수가 만듭니다.

`PackageFinder` 클래스는 [개요](#index-overview) 절에 나열된 모든 일을 담당합니다. 예를 들어 [PEP 503](https://www.python.org/dev/peps/pep-0503/) simple 저장소의 HTML 페이지를 가져와 파싱하고, simple 저장소 페이지의 어떤 링크가 각 요구 사항과 관련 있는지 평가하며, 관련 링크에서 나온 설치 후보를 더 걸러 내고 선호도에 따라 정렬합니다.

`PackageFinder`의 주요 최상위 메서드 중 하나는 `find_best_candidate()`입니다. 이 메서드는 다음 두 가지 일을 합니다.

1. `find_all_candidates()` 메서드를 호출합니다. 이 메서드는 사용자가 제공한 인덱스 URL과 위치를 읽고 파싱하여 가능한 모든 패키지 링크를 모으고([LinkCollector](#link-collector-class) 클래스의 `collect_sources()` 메서드), 그 링크 중 일부를 걸러 내기 위해 [LinkEvaluator](#link-evaluator-class) 객체를 생성한 다음, `InstallationCandidates`(즉 설치 후보)의 목록을 반환합니다. 이는 위 [개요](#index-overview)의 1-3단계에 해당합니다.
2. `CandidateEvaluator` 객체를 생성하고 이를 사용해 최선의 후보를 결정합니다. `find_all_candidates()`의 반환값에 대해 `CandidateEvaluator` 클래스의 `compute_best_candidate()` 메서드를 호출하는 방식입니다. 이는 개요의 4-5단계에 해당합니다.

`PackageFinder`에는 [PEP 503](https://www.python.org/dev/peps/pep-0503/) “simple 저장소” 프로젝트 페이지를 처리하는 `process_project_url()` 메서드(`find_best_candidate()`가 호출함)도 있습니다. 이 메서드는 PEP 503 프로젝트 페이지 URL에서 HTML을 가져와 파싱하고, 앵커 요소를 추출해 `Link` 객체를 만든 다음, 그 링크를 평가합니다.

## `LinkCollector` 클래스

[LinkCollector](#link-collector-class) 클래스는 파일 시스템 위치와 `PackageFinder`가 접근해야 하는 [PEP 503](https://www.python.org/dev/peps/pep-0503/) 프로젝트 페이지 URL에서 패키지 파일에 대한 “링크”(`Link` 객체로 표현됨)의 원시 목록을 모으는 일을 담당합니다.

`LinkCollector` 클래스는 어느 위치에서 링크를 모을지 결정할 때 사용자의 [--find-links](../../cli/pip_install.md#install-find-links), [--extra-index-url](../../cli/pip_install.md#install-extra-index-url) 및 관련 옵션을 고려합니다. 이 클래스의 주 메서드는 `collect_sources()` 메서드입니다. [PackageFinder](#package-finder-class) 클래스는 `find_all_candidates()` 메서드의 첫 단계로 이 메서드를 호출합니다.

`LinkCollector`에는 프로젝트 페이지 URL에서 HTML을 가져오는 `fetch_page()` 메서드도 있습니다. 이 메서드는 HTML을 파싱하지 않는다는 점에서 “똑똑하지 않습니다”.

`LinkCollector` 클래스는 `index` 하위 패키지에서 네트워크 요청을 하는 유일한 클래스이며, 요청에 필요한 pip의 구성 옵션과 상태를 저장하는 `PipSession`에 직접 의존하는 유일한 클래스입니다.

## `LinkEvaluator` 클래스

`LinkEvaluator` 클래스에는 (예를 들어 simple 저장소 페이지의) 링크가 설치 후보가 되기 위한 최소 조건을 만족하는지 판별하는 비즈니스 로직이 들어 있습니다(만족하면 `InstallationCandidate` 객체가 만들어짐). 이를 판별할 때 `LinkEvaluator` 인스턴스는 대상 Python 인터프리터 같은 정보와 함께 바이너리 파일을 허용하거나 선호하는지 같은 사용자 선호를 사용합니다.

구체적으로 `LinkEvaluator` 클래스에는 링크가 설치 후보인지를 반환하는 `evaluate_link()` 메서드가 있습니다.

이 클래스의 인스턴스는 `PackageFinder` 클래스의 `make_link_evaluator()`가 요구 사항별로 만듭니다.

## `CandidateEvaluator` 클래스

`CandidateEvaluator` 클래스에는 어떤 `InstallationCandidate` 객체를 선호해야 하는지 평가하는 비즈니스 로직이 들어 있습니다. 이는 `LinkEvaluator` 클래스가 수행하는 것보다 더 세밀한 판별이라고 볼 수 있습니다.

특히 `CandidateEvaluator` 클래스는 판별할 때 `LinkEvaluator`처럼 각 후보를 따로 평가하지 않고 `InstallationCandidate` 객체 집합 전체를 사용합니다. 예를 들어 사전 릴리스를 선택할 수 있는지, 또는 해시가 일치하지 않는 파일을 선택할 수 있는지는 모음 전체의 속성에 달려 있습니다.

`CandidateEvaluator` 클래스는 대상 Python 인터프리터와 호환되는 [플랫폼 태그](https://packaging.python.org/en/latest/specifications/platform-compatibility-tags/#platform-compatibility-tags "(pypug에서)") 목록, 사용자가 제공한 해시, 그 밖의 사용자 선호 등의 정보를 사용합니다.

구체적으로 이 클래스에는 `get_applicable_candidates()` 메서드가 있습니다. 이 메서드는 `LinkEvaluator` 클래스의 `evaluate_link()` 메서드가 받아들인 링크에서 만들어진 `InstallationCandidate` 객체를 받아 “적용 가능한” 후보 목록으로 걸러 내고 선호도에 따라 정렬합니다.

`CandidateEvaluator` 클래스에는 최선의(즉 가장 선호되는) 후보를 반환하는 `sort_best_candidate()` 메서드도 있습니다.

마지막으로 이 클래스에는 `compute_best_candidate()` 메서드가 있습니다. 이 메서드는 `get_applicable_candidates()`에 이어 `sort_best_candidate()`를 호출한 다음, 결정의 중간 결과와 최종 결과를 모두 캡슐화한 [BestCandidateResult](#best-candidate-result-class) 객체를 반환합니다.

`CandidateEvaluator`의 인스턴스는 `PackageFinder` 클래스의 `make_candidate_evaluator()` 메서드가 요구 사항별로 만듭니다.

## `CandidatePreferences` 클래스

`CandidatePreferences` 클래스는 `PackageFinder`가 (`PackageFinder` 클래스의 `make_candidate_evaluator()` 메서드를 통해) `CandidateEvaluator` 객체를 생성할 때 사용하는 사용자 선호 일부를 묶는 단순한 컨테이너 클래스입니다.

`PackageFinder` 인스턴스에는 값이 `CandidatePreferences` 인스턴스인 `_candidate_prefs` 어트리뷰트가 있습니다. `PackageFinder`는 여러 책임과 동작을 제어하는 여러 옵션을 가지고 있으므로, `CandidateEvaluator`에 해당하는 선호를 묶어 두면 메인테이너가 어떤 어트리뷰트가 `CandidateEvaluator`에만 필요한지 아는 데 도움이 됩니다.

## `BestCandidateResult` 클래스

`BestCandidateResult` 클래스는 요구 사항에 대한 최선의 후보를 찾은 결과를 캡슐화하는 편의용 “컨테이너” 클래스입니다. (여기서 “컨테이너”란 단순히 데이터를 담고 있으며 비즈니스 로직이나 상태를 바꾸는 자체 메서드가 없는 객체를 뜻합니다.) 최종 결과뿐 아니라 결과를 결정하는 데 사용된 중간 값도 저장합니다.

이 클래스는 `CandidateEvaluator` 클래스의 `compute_best_candidate()` 메서드와 `PackageFinder` 클래스의 `find_best_candidate()` 메서드의 반환 타입입니다.
