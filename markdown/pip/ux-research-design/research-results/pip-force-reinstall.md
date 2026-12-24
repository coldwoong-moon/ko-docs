<!-- 원문: https://pip.pypa.io/en/stable/ux-research-design/research-results/pip-force-reinstall.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip --force-reinstall

## 문제

현재 `pip install [package-name] --force-reinstall`을 실행하면 pip는 이전에 설치된 버전으로 패키지를 다시 설치하는 대신 사용할 수 있는 최신 버전으로 패키지를 설치합니다.

즉 `pip install [package name] --force-reinstall`은 `pip [package name] --upgrade`처럼 동작합니다

사용자가 이 암묵적인 동작을 이해하는지(또는 원하는지) 알아보고자 합니다.

자세한 내용은 [이 GitHub 이슈](https://github.com/pypa/pip/issues/8238)에서 볼 수 있습니다.

[권장 사항으로 건너뛰기](#recommendations)

## 연구

사용자가 `--force-reinstall` 옵션에서 무엇을 원하는지 이해하기 위해 다음 시나리오로 설문 조사를 시작했습니다.

> You have the requests package and its dependencies installed:
>
> requests==2.22.0  
> asgiref==3.2.10  
> certifi==2020.6.20  
> chardet==3.0.4  
> Django==3.1  
> idna==2.8  
> pytz==2020.1  
> sqlparse==0.3.1  
> urllib3==1.25.10
>
> ‘pip install requests --force-reinstall’을 실행합니다. 어떤 일이 일어나야 할까요?

응답자는 다음 선택지 중 하나를 고를 수 있었습니다.

- pip가 같은 버전의 requests를 다시 설치합니다. pip는 requests의 의존성을 다시 설치하지 않습니다.
- pip가 requests와 그 의존성을 다시 설치하며, 이 패키지들을 모두 호환되는 최신 버전으로 업데이트합니다
- pip가 requests와 그 의존성을 다시 설치하며, 모든 패키지를 같은 버전으로 유지합니다
- pip가 requests를 다시 설치하며 최신 버전으로 업데이트합니다. pip는 새 버전을 지원하는 데 필요한 경우 requests의 의존성을 업데이트합니다.
- pip가 무엇을 해야 하는지 모르겠습니다
- 질문을 이해하지 못했습니다
- 기타(응답자가 자신의 답을 제공할 수 있음)

`pip --force-reinstall`이 얼마나 유용한지, 얼마나 자주 사용하는지도 물었습니다.

## 결과

설문 조사에 총 190개의 응답을 받았으며, 186명이 `--force-reinstall` 옵션을 실행했을 때 pip가 무엇을 해야 하는지 알려 주었습니다.

![설문 조사 결과를 보여 주는 원형 차트](https://i.imgur.com/yoN02o9.png)

- 응답자의 **31.7%**(59/186)는 pip가 requests와 그 의존성을 다시 설치하되 모든 패키지를 같은 버전으로 유지해야 한다고 말했습니다
- 응답자의 **28%**(52/186)는 pip가 requests를 최신 버전으로 업데이트하며 다시 설치하고, 새 버전을 지원하는 데 필요한 경우 requests의 의존성을 업데이트해야 한다고 말했습니다.
- 응답자의 **15.6%**(29/186)는 pip가 requests와 그 의존성을 다시 설치하며 이 패키지들을 모두 호환되는 최신 버전으로 업데이트해야 한다고 말했습니다
- 응답자의 **14%**(26/186)는 pip가 같은 버전의 requests를 다시 설치하고 requests의 의존성은 다시 설치하지 않아야 한다고 말했습니다

(묶을 수 없는 응답은 무시하고) 응답을 “업그레이드” 또는 “업그레이드하지 않음”으로 묶으면 다음과 같습니다.

- 응답자의 46.32%(88/186)는 pip가 같은 버전의 requests를 설치해야 한다고, 즉 `--force-reinstall`이 암묵적으로 업그레이드하지 *않아야* 한다고 생각했습니다
- 응답자의 43.16%(82/186)는 pip가 requests를 최신 버전으로 업그레이드해야 한다고, 즉 `--force-reinstall`이 암묵적으로 업그레이드*해야* 한다고 생각했습니다

대부분의 응답자는 `--force-reinstall`을 “거의 사용하지 않습니다”(65.6%).

![사용자가 --force-reinstall을 얼마나 자주 사용하는지 묻는 설문 질문 스크린샷](https://i.imgur.com/fjLQUPV.png) ![사용자가 --force-reinstall을 얼마나 자주 사용하는지 보여 주는 막대 차트](https://i.imgur.com/Xe1XDkI.png)

`--force-reinstall`을 자주 또는 매우 자주 사용한다고 말한 응답자 중에서는 다음과 같습니다.

- 응답자의 54.54%(6/11)는 pip가 같은 버전의 requests를 설치해야 한다고, 즉 `--force-reinstall`이 암묵적으로 업그레이드하지 *않아야* 한다고 생각했습니다
- 응답자의 45.45%(5/11)는 pip가 requests를 최신 버전으로 업그레이드해야 한다고, 즉 `--force-reinstall`이 암묵적으로 업그레이드*해야* 한다고 생각했습니다

응답자는 `--force-reinstall`이 유용하다기보다 유용하지 않다고 생각합니다.

![사용자가 --force-reinstall을 얼마나 유용하게 여기는지 묻는 설문 질문 스크린샷](https://i.imgur.com/6cv4lFn.png) ![사용자가 --force-reinstall을 얼마나 유용하게 여기는지 보여 주는 막대 차트](https://i.imgur.com/gMUBDBo.png)

`--force-reinstall`이 유용하거나 매우 유용하다고 말한 응답자 중에서는 다음과 같습니다.

- 응답자의 38.46%(20/52)는 pip가 같은 버전의 requests를 설치해야 한다고, 즉 `--force-reinstall`이 암묵적으로 업그레이드하지 *않아야* 한다고 생각했습니다
- 응답자의 50%(26/52)는 pip가 requests를 최신 버전으로 업그레이드해야 한다고, 즉 `--force-reinstall`이 암묵적으로 업그레이드*해야* 한다고 생각했습니다

## 권장 사항

이 옵션은 자주 사용되지 않고 유용하다는 평가도 높지 않으므로, 개발 팀이 *유지 관리 부담을 줄이고자 한다면* `--force-reinstall`을 제거하는 것을 고려할 것을 권장합니다.

이 경우 사용자가 `--force-reinstall`을 사용하려고 할 때 다음 메시지를 표시할 것을 권장합니다.

> 오류: pip install --force-reinstall 옵션은 더 이상 존재하지 않습니다. 최신 상태인 패키지를 교체하려면 pip uninstall 다음에 pip install을 사용하고, 패키지를 사용할 수 있는 최신 버전으로 업데이트하려면 pip install --upgrade를 사용하세요.

pip 개발 팀이 `--force-reinstall`을 유지하고자 한다면, pip 사용자가 다른 동작에 대한 명확한 선호를 나타내지 않았으므로 현재의 (암묵적 업그레이드) 동작을 유지할 것을 권장합니다.

이 경우 [도움말 텍스트](https://pip.pypa.io/en/stable/reference/pip_install/#cmdoption-force-reinstall)를 더 명시적으로 개선할 것을 권장합니다.

기존 도움말 텍스트:

> 이미 최신 상태이더라도 모든 패키지를 다시 설치합니다.

새 도움말 텍스트:

> 이미 최신 상태이더라도 패키지와 그 의존성을 다시 설치합니다. 패키지가 최신 상태가 아니면 (버전 지정자를 사용하지 않는 한) 최신 버전으로 업그레이드합니다.
