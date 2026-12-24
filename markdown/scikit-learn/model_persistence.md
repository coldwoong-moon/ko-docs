<!-- 원문: https://scikit-learn.org/stable/model_persistence.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 11. 모델 지속성

모델 지속성 방법 요약

| 지속성 방법 | 장점 | 위험 / 단점 |
| --- | --- | --- |
| [ONNX](#onnx-persistence) | - Python 환경 없이 모델 제공 - 제공 환경과 훈련 환경이 서로 독립적 - 가장 안전한 선택지 | - 모든 scikit-learn 모델을 지원하지는 않음 - 사용자 정의 추정기를 지원하려면 더 많은 작업이 필요함 - 원래 Python 객체가 사라지며 재구성할 수 없음 |
| [skops.io](#skops-persistence) | - `pickle` 기반 형식보다 더 안전함 - 불러오지 않고 내용을 부분적으로 검증할 수 있음 | - `pickle` 기반 형식만큼 빠르지 않음 - `pickle` 기반 형식보다 지원하는 타입이 적음 - 훈련 환경과 같은 환경이 필요함 |
| [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)") | - Python에 내장됨 - 대부분의 Python 객체를 직렬화할 수 있음 - `protocol=5`를 사용하면 메모리를 효율적으로 사용함 | - 불러올 때 임의의 코드가 실행될 수 있음 - 훈련 환경과 같은 환경이 필요함 |
| `joblib` | - 효율적인 메모리 사용 - 메모리 매핑 지원 - 압축과 압축 해제를 위한 간편한 방법 | - Pickle 기반 형식 - 불러올 때 임의의 코드가 실행될 수 있음 - 훈련 환경과 같은 환경이 필요함 |
| [cloudpickle](https://github.com/cloudpipe/cloudpickle) | - 패키지로 만들지 않은 사용자 정의 Python 코드를 직렬화할 수 있음 - `protocol=5`를 사용하는 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")과 비슷한 불러오기 효율 | - Pickle 기반 형식 - 불러올 때 임의의 코드가 실행될 수 있음 - 상위 호환성을 보장하지 않음 - 훈련 환경과 같은 환경이 필요함 |

scikit-learn 모델을 훈련한 다음에는 다시 훈련하지 않고 나중에 사용할 수 있도록 모델을 저장하는 방법이 있으면 좋습니다. 용도에 따라 scikit-learn 모델을 저장하는 몇 가지 방법이 있으며, 여기서는 어떤 것이 가장 적합한지 결정하는 데 도움을 줍니다. 결정을 내리려면 다음 질문에 답해야 합니다.

1. 저장한 다음에 Python 객체가 필요한가요, 아니면 모델을 제공하고 예측을 얻기 위해서만 저장하면 되나요?

모델을 제공하기만 하면 되고 Python 객체 자체를 더 조사할 필요가 없으면 [ONNX](#onnx-persistence)가 가장 적합할 수 있습니다. ONNX가 모든 모델을 지원하지는 않는다는 점에 유의하세요.

ONNX가 용도에 적합하지 않으면 다음 질문은 이렇습니다.

2. 모델의 출처를 절대적으로 신뢰하나요, 아니면 저장된 모델의 출처와 관련해 보안 우려가 있나요?

보안 우려가 있으면 [skops.io](#skops-persistence)를 사용하는 것을 고려해야 합니다. 이는 Python 객체를 돌려주지만, `pickle` 기반 지속성 솔루션과 달리 저장된 모델을 불러올 때 임의의 코드 실행을 자동으로 허용하지 않습니다. 이를 위해서는 저장된 파일을 수동으로 조사해야 하며, `skops.io`로 할 수 있다는 점에 유의하세요.

다른 솔루션은 불러올 파일의 출처를 절대적으로 신뢰한다고 가정합니다. 모두 내부적으로 pickle 프로토콜을 사용하므로, 저장된 파일을 불러올 때 임의의 코드 실행에 취약하기 때문입니다.

3. 모델을 불러오는 성능과, 디스크의 메모리 매핑된 객체가 유용한 프로세스 간 공유가 중요한가요?

그렇다면 [joblib](#pickle-persistence) 사용을 고려할 수 있습니다. 이것이 주요 관심사가 아니면 내장 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)") 모듈을 사용할 수 있습니다.

4. [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")이나 `joblib`을 시도했는데 모델을 저장할 수 없었나요? 예를 들어 모델에 사용자 정의 함수가 있을 때 이런 일이 발생할 수 있습니다.

그렇다면 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")이나 `joblib`으로 직렬화할 수 없는 특정 객체를 직렬화할 수 있는 [cloudpickle](https://github.com/cloudpipe/cloudpickle)을 사용할 수 있습니다.

## 11.1. 워크플로 개요

일반적인 워크플로에서 첫 번째 단계는 scikit-learn과 scikit-learn 호환 라이브러리를 사용해 모델을 훈련하는 것입니다. scikit-learn 추정기와 서드 파티 추정기에 대한 지원은 지속성 방법마다 다르다는 점에 유의하세요.

### 11.1.1. 모델 훈련 및 저장

적절한 모델을 만드는 것은 용도에 따라 다릅니다. 예로 여기서는 iris 데이터셋에서 [`sklearn.ensemble.HistGradientBoostingClassifier`](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html#sklearn.ensemble.HistGradientBoostingClassifier "(sklref에서)")를 훈련합니다:

```python
>>> from sklearn import ensemble
>>> from sklearn import datasets
>>> clf = ensemble.HistGradientBoostingClassifier()
>>> X, y = datasets.load_iris(return_X_y=True)
>>> clf.fit(X, y)
HistGradientBoostingClassifier()
```

모델을 훈련하고 나면 원하는 방법으로 저장한 다음, 별도의 환경에서 모델을 불러와 주어진 입력 데이터에 대한 예측을 얻을 수 있습니다. 여기서 모델을 어떻게 저장하고 제공할 계획인지에 따라 두 가지 주요 경로가 있습니다.

- [ONNX](#onnx-persistence): 모델을 불러오고 런타임을 사용해 예측을 얻으려면 `ONNX` 런타임과 적절한 의존성이 설치된 환경이 필요합니다. 이 환경은 최소한으로 구성할 수 있으며, 모델을 불러오고 예측을 계산하는 데 Python을 반드시 설치할 필요도 없습니다. 또한 `onnxruntime`은 보통 작은 모델에서 예측을 계산할 때 Python보다 훨씬 적은 RAM이 필요하다는 점에 유의하세요.
- `skops.io`, [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)"), `joblib`, [cloudpickle](https://github.com/cloudpipe/cloudpickle): 모델을 불러와 예측을 얻으려면 적절한 의존성이 설치된 Python 환경이 필요합니다. 이 환경에는 모델을 훈련한 환경과 같은 **패키지**가 같은 **버전**으로 있어야 합니다. 이 방법들은 모두 다른 버전의 scikit-learn으로 훈련한 모델을 불러오는 것을 지원하지 않으며, `numpy`와 `scipy` 같은 다른 의존성의 버전이 다른 경우도 지원하지 않을 수 있다는 점에 유의하세요. 또 다른 우려는 저장된 모델을 다른 하드웨어에서 실행하는 것인데, 대부분의 경우 저장된 모델을 다른 하드웨어에서 불러올 수 있을 것입니다.

## 11.2. ONNX

`ONNX`, 즉 [Open Neural Network Exchange](https://onnx.ai/) 형식은 모델을 저장한 다음 Python 객체 자체를 불러올 필요 없이 저장된 아티팩트를 사용해 예측을 얻어야 하는 용도에 가장 적합합니다. `ONNX` 런타임에는 `python`이 필요하지 않으므로, 제공 환경을 가볍고 최소한으로 유지해야 하는 경우에도 유용합니다.

`ONNX`는 모델의 이진 직렬화입니다. 데이터 모델의 상호운용 가능한 표현의 사용성을 개선하기 위해 개발되었습니다. 서로 다른 머신러닝 프레임워크 사이에서 데이터 모델의 변환을 쉽게 하고, 서로 다른 컴퓨팅 아키텍처에서의 이식성을 개선하는 것을 목표로 합니다. 자세한 내용은 [ONNX 튜토리얼](https://onnx.ai/get-started.html)에서 볼 수 있습니다. scikit-learn 모델을 `ONNX`로 변환하기 위해 [sklearn-onnx](https://onnx.ai/sklearn-onnx/)가 개발되었습니다. 하지만 모든 scikit-learn 모델을 지원하지는 않으며, 핵심 scikit-learn으로 제한되어 있고 대부분의 서드 파티 추정기를 지원하지 않습니다. 서드 파티 추정기나 사용자 정의 추정기를 위한 사용자 정의 변환 도구를 작성할 수 있지만, 이를 위한 문서가 부족해 어려울 수 있습니다.

ONNX 사용하기

모델을 `ONNX` 형식으로 변환하려면 변환 도구에 입력에 관한 정보도 제공해야 하며, 이에 관한 자세한 내용은 [여기](https://onnx.ai/sklearn-onnx/index.html)에서 읽을 수 있습니다:

```python
from skl2onnx import to_onnx
onx = to_onnx(clf, X[:1].astype(numpy.float32), target_opset=12)
with open("filename.onnx", "wb") as f:
    f.write(onx.SerializeToString())
```

Python에서 모델을 불러오고 `ONNX` 런타임을 사용해 예측을 얻을 수 있습니다:

```python
from onnxruntime import InferenceSession
with open("filename.onnx", "rb") as f:
    onx = f.read()
sess = InferenceSession(onx, providers=["CPUExecutionProvider"])
pred_ort = sess.run(None, {"X": X_test.astype(numpy.float32)})[0]
```

## 11.3. `skops.io`

`skops.io`는 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")의 사용을 피하고, 기본적으로 또는 사용자가 신뢰하는 타입과 함수 참조가 있는 파일만 불러옵니다. 따라서 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)"), `joblib`, [cloudpickle](https://github.com/cloudpipe/cloudpickle)보다 더 안전한 형식을 제공합니다.

skops 사용하기

API는 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")과 매우 비슷하며, [문서](https://skops.readthedocs.io/en/stable/persistence.html)에서 설명하는 대로 `skops.io.dump`와 `skops.io.dumps`를 사용해 모델을 저장할 수 있습니다:

```python
import skops.io as sio
obj = sio.dump(clf, "filename.skops")
```

그리고 `skops.io.load`와 `skops.io.loads`를 사용해 다시 불러올 수 있습니다. 하지만 신뢰하는 타입을 지정해야 합니다. `skops.io.get_untrusted_types`를 사용해 덤프한 객체/파일에 있는 알 수 없는 타입을 얻고, 내용을 확인한 다음 load 함수에 전달할 수 있습니다:

```python
unknown_types = sio.get_untrusted_types(file="filename.skops")
# investigate the contents of unknown_types, and only load if you trust
# everything you see.
clf = sio.load("filename.skops", trusted=unknown_types)
```

이 형식과 관련된 문제와 기능 요청은 [skops 이슈 트래커](https://github.com/skops-dev/skops/issues)에 보고하세요.

## 11.4. `pickle`, `joblib`, `cloudpickle`

이 세 모듈/패키지는 내부적으로 `pickle` 프로토콜을 사용하지만 약간의 차이가 있습니다.

- [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")은 Python 표준 라이브러리의 모듈입니다. 사용자 정의 Python 클래스와 객체를 포함해 모든 Python 객체를 직렬화하고 역직렬화할 수 있습니다.
- `joblib`은 큰 머신러닝 모델이나 큰 numpy 배열을 다룰 때 `pickle`보다 더 효율적입니다.
- [cloudpickle](https://github.com/cloudpipe/cloudpickle)은 사용자 정의 함수와 람다 함수처럼 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")이나 `joblib`으로 직렬화할 수 없는 특정 객체를 직렬화할 수 있습니다. 예를 들어 [`FunctionTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.FunctionTransformer.html#sklearn.preprocessing.FunctionTransformer "(sklref에서)")를 사용하면서 사용자 정의 함수로 데이터를 변환할 때 이런 일이 발생할 수 있습니다.

`pickle`, `joblib` 또는 `cloudpickle` 사용하기

용도에 따라 이 세 방법 중 하나를 선택해 scikit-learn 모델을 저장하고 불러올 수 있으며, 모두 같은 API를 따릅니다:

```python
# Here you can replace pickle with joblib or cloudpickle
from pickle import dump
with open("filename.pkl", "wb") as f:
    dump(clf, f, protocol=5)
```

메모리 사용량을 줄이고, 모델에 학습된 어트리뷰트로 저장된 큰 NumPy 배열을 더 빠르게 저장하고 불러오려면 `protocol=5`를 사용하는 것이 좋습니다. 또는 (작성 시점 기준으로) Python 3.8 이상에서 `protocol=5`와 동등한 `protocol=pickle.HIGHEST_PROTOCOL`을 전달할 수 있습니다.

나중에 필요할 때 저장된 파일에서 같은 객체를 불러올 수 있습니다:

```python
# Here you can replace pickle with joblib or cloudpickle
from pickle import load
with open("filename.pkl", "rb") as f:
    clf = load(f)
```

## 11.5. 보안 및 유지 관리 제한 사항

[`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")(그리고 확장하면 `joblib`과 `cloudpickle`)에는 설계상 문서화된 보안 취약점이 많이 있으며, 아티팩트, 즉 pickle 파일이 신뢰할 수 있고 검증된 출처에서 온 경우에만 사용해야 합니다. 신뢰할 수 없는 출처의 코드를 절대 실행해서는 안 되는 것과 마찬가지로, 신뢰할 수 없는 출처의 pickle 파일을 절대 불러와서는 안 됩니다.

또한 `ONNX` 형식으로 임의의 계산을 표현할 수 있으므로, 계산 및 메모리 악용으로부터 보호하기 위해 샌드박스 환경에서 `ONNX`를 사용해 모델을 제공하는 것이 좋다는 점에 유의하세요.

또한 다른 버전의 scikit-learn으로 훈련한 모델을 불러오는 지원되는 방법은 없다는 점에 유의하세요. `skops.io`, `joblib`, [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)"), [cloudpickle](https://github.com/cloudpipe/cloudpickle)을 사용하면 한 버전의 scikit-learn으로 저장한 모델을 다른 버전에서 불러올 수 있을지도 모르지만, 이는 전혀 지원되지 않으며 권장하지 않습니다. 이런 데이터에 수행한 연산은 다르거나 예상하지 못한 결과를 낼 수 있으며, Python 프로세스가 비정상 종료될 수도 있다는 점도 명심해야 합니다.

향후 버전의 scikit-learn으로 비슷한 모델을 다시 만들려면 pickle로 저장한 모델과 함께 추가 메타데이터를 저장해야 합니다.

- 훈련 데이터(예: 변경할 수 없는 스냅숏에 대한 참조)
- 모델을 생성하는 데 사용한 Python 소스 코드
- scikit-learn과 그 의존성의 버전
- 훈련 데이터에서 얻은 교차 검증 점수

그러면 교차 검증 점수가 이전과 같은 범위에 있는지 확인할 수 있습니다.

몇 가지 예외를 제외하면, 같은 버전의 의존성과 Python을 사용한다고 가정할 때 저장된 모델은 운영 체제와 하드웨어 아키텍처 사이에서 이식 가능해야 합니다. 이식할 수 없는 추정기를 발견하면 GitHub에 이슈를 열어 주세요. 저장된 모델은 환경과 의존성을 고정하기 위해 Docker 같은 컨테이너를 사용해 프로덕션에 배포하는 경우가 많습니다.

이러한 문제에 대해 더 알아보려면 다음 발표를 참고하세요.

- [Adrin Jalali: Let’s exploit pickle, and skops to the rescue! | PyData
  Amsterdam 2023](https://www.youtube.com/watch?v=9w_H5OSTO9A).
- [Alex Gaynor: Pickles are for Delis, not Software - PyCon 2014](https://pyvideo.org/video/2566/pickles-are-for-delis-not-software).

### 11.5.1. 프로덕션에서 훈련 환경 재현하기

사용하는 의존성의 버전이 훈련과 프로덕션에서 다르면, 훈련된 모델을 사용하는 동안 예상하지 못한 동작과 오류가 발생할 수 있습니다. 이런 상황을 방지하려면 훈련 환경과 프로덕션 환경 모두에서 같은 의존성과 버전을 사용하는 것이 좋습니다. 이런 전이적 의존성은 `pip`, `mamba`, `conda`, `poetry`, `conda-lock`, `pixi` 등의 패키지 관리 도구를 사용해 고정할 수 있습니다.

이전 버전의 scikit-learn 라이브러리와 그 의존성으로 훈련한 모델을 업데이트된 소프트웨어 환경에서 항상 불러올 수 있는 것은 아닙니다. 대신 모든 라이브러리의 새 버전으로 모델을 다시 훈련해야 할 수 있습니다. 따라서 모델을 훈련할 때는 업데이트된 소프트웨어에 대해 같은 훈련 환경을 자동으로 재구성할 수 있도록, 훈련 레시피(예: Python 스크립트), 훈련 세트 정보, 모든 의존성에 관한 메타데이터를 기록하는 것이 중요합니다.

InconsistentVersionWarning

추정기를 pickle로 저장한 버전과 일치하지 않는 scikit-learn 버전으로 추정기를 불러오면 [`InconsistentVersionWarning`](https://scikit-learn.org/stable/modules/generated/sklearn.exceptions.InconsistentVersionWarning.html#sklearn.exceptions.InconsistentVersionWarning "(sklref에서)")이 발생합니다. 이 경고를 포착해 추정기를 pickle로 저장한 원래 버전을 얻을 수 있습니다:

```python
from sklearn.exceptions import InconsistentVersionWarning
warnings.simplefilter("error", InconsistentVersionWarning)

try:
    with open("model_from_previous_version.pickle", "rb") as f:
        est = pickle.load(f)
except InconsistentVersionWarning as w:
    print(w.original_sklearn_version)
```

### 11.5.2. 모델 아티팩트 제공하기

scikit-learn 모델을 훈련한 다음의 마지막 단계는 모델을 제공하는 것입니다. 훈련된 모델을 성공적으로 불러오고 나면 여러 예측 요청을 처리하도록 제공할 수 있습니다. 여기에는 사양에 따라 컨테이너화나 다른 모델 배포 전략을 사용해 모델을 웹 서비스로 배포하는 것이 포함될 수 있습니다.

## 11.6. 핵심 사항 요약

모델 지속성에 대한 여러 접근 방식을 바탕으로 각 접근 방식의 핵심 사항을 다음과 같이 요약할 수 있습니다.

- `ONNX`: (scikit-learn 외에도) 모든 머신러닝 모델이나 딥러닝 모델을 저장하기 위한 통일된 형식을 제공하며, 모델 추론(예측)에 유용합니다. 하지만 서로 다른 프레임워크에서 호환성 문제가 발생할 수 있습니다.
- `skops.io`: `skops.io`를 사용하면 훈련된 scikit-learn 모델을 쉽게 공유하고 프로덕션에 투입할 수 있습니다. 사용자가 명시적으로 요청하지 않는 한 임의의 코드를 불러오지 않으므로 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")에 기반한 대안보다 더 안전합니다. 이런 코드는 패키지로 만들어져 있고 대상 Python 환경에서 임포트할 수 있어야 합니다.
- `joblib`: `mmap_mode="r"`을 사용하면 효율적인 메모리 매핑 기법 덕분에 여러 Python 프로세스에서 같은 저장된 모델을 사용할 때 더 빠릅니다. 추가 코드 없이 저장된 객체를 압축하고 압축 해제하는 간편한 방법도 제공합니다. 하지만 다른 모든 pickle 기반 지속성 메커니즘과 마찬가지로 신뢰할 수 없는 출처의 모델을 불러올 때 악성 코드의 실행을 유발할 수 있습니다.
- [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)"): Python에 내장되어 있으며, 대상 환경에서 임포트할 수 있는 패키지에 정의되어 있는 한 사용자 정의 Python 클래스와 함수를 포함해 대부분의 Python 객체를 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")로 직렬화하고 역직렬화할 수 있습니다. [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")을 사용하면 scikit-learn 모델을 쉽게 저장하고 불러올 수 있지만, 신뢰할 수 없는 출처의 모델을 불러오는 동안 악성 코드의 실행을 유발할 수 있습니다. 모델을 `protocol=5`로 저장했다면 [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)")은 메모리 면에서도 매우 효율적일 수 있지만 메모리 매핑은 지원하지 않습니다.
- [cloudpickle](https://github.com/cloudpipe/cloudpickle): (메모리 매핑이 없는) [`pickle`](../python/library/pickle.md#module-pickle "(in Python v3.15)") 및 `joblib`과 비슷한 불러오기 효율을 가지지만, 람다 표현식과 대화형으로 정의한 함수 및 클래스 같은 사용자 정의 Python 코드를 직렬화하는 추가적인 유연성을 제공합니다. 훈련 스크립트 자체에, 더 일반적으로는 임포트할 수 있는 Python 패키지 밖에 정의된 함수를 감싸는 [`sklearn.preprocessing.FunctionTransformer`](https://scikit-learn.org/stable/modules/generated/sklearn.preprocessing.FunctionTransformer.html#sklearn.preprocessing.FunctionTransformer "(sklref에서)") 같은 사용자 정의 Python 구성 요소가 있는 파이프라인을 저장하기 위한 최후의 수단일 수 있습니다. [cloudpickle](https://github.com/cloudpipe/cloudpickle)은 상위 호환성을 보장하지 않으며, 저장된 모델을 불러오려면 모델을 정의하는 데 사용한 모든 라이브러리의 같은 버전과 함께 같은 버전의 [cloudpickle](https://github.com/cloudpipe/cloudpickle)이 필요할 수 있다는 점에 유의하세요. 다른 pickle 기반 지속성 메커니즘과 마찬가지로 신뢰할 수 없는 출처의 모델을 불러오는 동안 악성 코드의 실행을 유발할 수 있습니다.
