<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/audio_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# `FeatureExtractors` 유틸리티

이 페이지는 *단시간 푸리에 변환*이나 *로그 멜 스펙트로그램* 같은 일반적인 알고리즘으로 원시 오디오에서 특수한 특징을 계산하기 위해 오디오 `FeatureExtractor`가 사용할 수 있는 모든 유틸리티 함수를 나열합니다.

대부분은 라이브러리에 있는 오디오 프로세서의 코드를 살펴볼 때만 유용합니다.

## 오디오 변환


### `transformers.audio_utils.hertz_to_mel` {#transformers.audio_utils.hertz_to_mel}

```python
transformers.audio_utils.hertz_to_mel(
    freq: float | np.ndarray,
    mel_scale: str = 'htk',
) -> float | np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L580)

주파수를 헤르츠에서 멜로 변환합니다.

**매개변수:**

- **`freq`** (`float` 또는 `np.ndarray`):

    헤르츠(Hz) 단위의 하나 이상의 주파수입니다.

- **`mel_scale`** (`str`, *선택*, 기본값 `"htk"`):

    사용할 멜 주파수 척도로, `"htk"`, `"kaldi"` 또는 `"slaney"`입니다.

**반환값:** `float` 또는 `np.ndarray`

멜 척도의 주파수.


### `transformers.audio_utils.mel_to_hertz` {#transformers.audio_utils.mel_to_hertz}

```python
transformers.audio_utils.mel_to_hertz(
    mels: float | np.ndarray,
    mel_scale: str = 'htk',
) -> float | np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L616)

주파수를 멜에서 헤르츠로 변환합니다.

**매개변수:**

- **`mels`** (`float` 또는 `np.ndarray`):

    멜 단위의 하나 이상의 주파수입니다.

- **`mel_scale`** (`str`, *선택*, `"htk"`):

    사용할 멜 주파수 척도로, `"htk"`, `"kaldi"` 또는 `"slaney"`입니다.

**반환값:** `float` 또는 `np.ndarray`

헤르츠 단위의 주파수.


### `transformers.audio_utils.mel_filter_bank` {#transformers.audio_utils.mel_filter_bank}

```python
transformers.audio_utils.mel_filter_bank(
    num_frequency_bins: int,
    num_mel_filters: int,
    min_frequency: float,
    max_frequency: float,
    sampling_rate: int,
    norm: str | None = None,
    mel_scale: str = 'htk',
    triangularize_in_mel_space: bool = False,
    dtype: str | np.dtype = np.float64,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L770)

멜 스펙트로그램을 얻는 데 사용하는 주파수 빈 변환 행렬을 만듭니다. 이를 *멜 필터 뱅크*라고 하며, 필터 수, 필터의 모양, 필터 간격을 두는 방식, 필터의 대역폭, 스펙트럼을 왜곡하는 방식이 서로 다른 여러 구현이 있습니다. 이러한 특징의 목표는 주파수에 따른 음높이 변화에 대한 인간의 비선형적 지각을 근사하는 것입니다.

문헌에는 여러 멜 필터 뱅크가 소개되었습니다. 다음 변형을 지원합니다.

- MFCC FB-20: 1980년 Davis와 Mermelstein이 소개했으며, 샘플링 주파수 10 kHz와 음성 대역폭 `[0, 4600]` Hz를 가정합니다.
- MFCC FB-24 HTK: Cambridge HMM Toolkit(HTK)(1995)에서 나온 것으로, 음성 대역폭 `[0, 8000]` Hz에 24개의 필터로 이루어진 필터 뱅크를 사용합니다. 샘플링 레이트 ≥ 16 kHz를 가정합니다.
- MFCC FB-40: 1998년 Slaney가 작성한 MATLAB용 Auditory Toolbox에서 나온 것으로, 샘플링 레이트 16 kHz와 음성 대역폭 `[133, 6854]` Hz를 가정합니다. 이 버전에는 면적 정규화도 포함됩니다.
- Skowronski와 Harris(2004)의 HFCC-E FB-29(Human Factor Cepstral Coefficients): 샘플링 레이트 12.5 kHz와 음성 대역폭 `[0, 6250]` Hz를 가정합니다.

이 코드는 *torchaudio*와 *librosa*에서 가져와 수정한 것입니다. torchaudio의 `melscale_fbanks` 기본 매개변수는 `"htk"` 필터를 구현하는 반면, librosa는 `"slaney"` 구현을 사용합니다.

**매개변수:**

- **`num_frequency_bins`** (`int`):

    주파수 빈의 수입니다(`n_fft // 2 + 1`과 같아야 하며, `n_fft`는 스펙트로그램을 계산하는 데 사용한 푸리에 변환의 크기임).

- **`num_mel_filters`** (`int`):

    생성할 멜 필터 수입니다.

- **`min_frequency`** (`float`):

    관심 있는 가장 낮은 주파수(Hz)입니다.

- **`max_frequency`** (`float`):

    관심 있는 가장 높은 주파수(Hz)입니다. `sampling_rate / 2`를 초과하지 않아야 합니다.

- **`sampling_rate`** (`int`):

    오디오 파형의 샘플 레이트입니다.

- **`norm`** (`str`, *선택*):

    `"slaney"`이면 삼각 멜 가중치를 멜 대역의 너비로 나눕니다(면적 정규화).

- **`mel_scale`** (`str`, *선택*, 기본값 `"htk"`):

    사용할 멜 주파수 척도로, `"htk"`, `"kaldi"` 또는 `"slaney"`입니다.

- **`triangularize_in_mel_space`** (`bool`, *선택*, 기본값 `False`):

    이 옵션을 활성화하면 삼각 필터를 주파수 공간이 아니라 멜 공간에 적용합니다. 멜 필터를 계산할 때 `torchaudio`와 같은 결과를 얻으려면 `true`로 설정해야 합니다.

- **`dtype`** (`str` 또는 `np.dtype`, *선택*, 기본값 `np.float64`):

    반환되는 필터의 데이터 타입입니다. 삼각 필터는 float64로 계산되고 `"slaney"` 정규화 전에 `dtype`으로 형 변환됩니다. `norm="slaney"`, `mel_scale="slaney"`, `dtype=np.float32`이면 결과는 `librosa.filters.mel(..., norm="slaney")`(전치됨)과 비트 단위로 정확히 일치합니다.

**반환값:** 형상이 (`num_frequency_bins`, `num_mel_filters`)인 `np.ndarray`

삼각 필터 뱅크 행렬. 스펙트로그램에서 멜 스펙트로그램으로 가는 투영 행렬입니다.


### `transformers.audio_utils.optimal_fft_length` {#transformers.audio_utils.optimal_fft_length}

```python
transformers.audio_utils.optimal_fft_length(window_length: int) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L869)

지정한 `window_length`에 가장 적합한 FFT 입력 크기를 찾습니다. 이 함수는 지정한 윈도 길이를 받아, 2의 거듭제곱이 아니면 다음 2의 거듭제곱으로 올림합니다.

FFT 알고리즘은 입력의 길이가 2의 거듭제곱일 때 가장 빠르게 작동하며, 이는 윈도나 분석 프레임의 크기보다 클 수 있습니다. 예를 들어 윈도가 400샘플이면 400샘플의 FFT 크기보다 512샘플의 FFT 입력 크기를 사용하는 것이 더 최적입니다. 더 큰 FFT 크기를 사용해도 탐지되는 주파수에는 영향이 없으며, 주파수 해상도가 높아질 뿐입니다(즉 주파수 빈이 더 작아짐).


### `transformers.audio_utils.window_function` {#transformers.audio_utils.window_function}

```python
transformers.audio_utils.window_function(
    window_length: int,
    name: str = 'hann',
    periodic: bool = True,
    frame_length: int | None = None,
    center: bool = True,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L882)

지정한 윈도가 담긴 배열을 반환합니다. 이 윈도는 `stft`와 함께 사용하기 위한 것입니다.

다음 윈도 유형을 지원합니다.

- `"boxcar"`: 직사각형 윈도
- `"hamming"`: 해밍 윈도
- `"hann"`: 한 윈도
- `"povey"`: Povey 윈도

**매개변수:**

- **`window_length`** (`int`):

    샘플 단위로 나타낸 윈도의 길이입니다.

- **`name`** (`str`, *선택*, 기본값 `"hann"`):

    윈도 함수의 이름입니다.

- **`periodic`** (`bool`, *선택*, 기본값 `True`):

    윈도가 주기적인지 대칭인지 여부입니다.

- **`frame_length`** (`int`, *선택*):

    샘플 단위로 나타낸 분석 프레임의 길이입니다. 윈도가 프레임 길이보다 작으면 0으로 패딩되도록 `frame_length` 값을 제공하세요.

- **`center`** (`bool`, *선택*, 기본값 `True`):

    FFT 버퍼 안에서 윈도를 가운데에 둘지 여부입니다. `frame_length`를 제공한 경우에만 사용합니다.

**반환값:**

윈도가 담긴, 형상이 `(window_length,)` 또는 `(frame_length,)`인 `np.ndarray`.


### `transformers.audio_utils.spectrogram` {#transformers.audio_utils.spectrogram}

```python
transformers.audio_utils.spectrogram(
    waveform: np.ndarray,
    window: np.ndarray,
    frame_length: int,
    hop_length: int,
    fft_length: int | None = None,
    power: float | None = 1.0,
    center: bool = True,
    pad_mode: str = 'reflect',
    onesided: bool = True,
    dither: float = 0.0,
    preemphasis: float | None = None,
    mel_filters: np.ndarray | None = None,
    mel_floor: float = 1e-10,
    log_mel: str | None = None,
    reference: float = 1.0,
    min_value: float = 1e-10,
    db_range: float | None = None,
    remove_dc_offset: bool = False,
    dtype: np.dtype = np.float32,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L946)

단시간 푸리에 변환을 사용해 하나의 파형에 대한 스펙트로그램을 계산합니다.

이 함수는 다음 종류의 스펙트로그램을 만들 수 있습니다.

- 진폭 스펙트로그램(`power = 1.0`)
- 파워 스펙트로그램(`power = 2.0`)
- 복소수 스펙트로그램(`power = None`)
- 로그 스펙트로그램(`log_mel` 인수 사용)
- 멜 스펙트로그램(`mel_filters` 제공)
- 로그-멜 스펙트로그램(`mel_filters`와 `log_mel` 제공)

작동 방식은 다음과 같습니다.

1. 입력 파형을 `frame_length - hop_length`개 샘플만큼 부분적으로 겹치는 `frame_length` 크기의 프레임으로 분할합니다.
2. 각 프레임에 윈도를 곱하고 크기가 `fft_length`인 버퍼에 넣습니다.
3. 윈도를 적용한 각 프레임의 DFT를 구합니다.
4. 결과를 스펙트로그램으로 쌓습니다.

길이가 서로 다를 수 있는 다음과 같은 샘플 데이터 "블록"을 구분합니다.

- 분석 프레임. 입력 파형을 분할하는 시간 조각의 크기입니다.
- 윈도. 스펙트럼 누설을 피하기 위해 각 분석 프레임에 윈도를 곱합니다.
- FFT 입력 버퍼. 이 길이가 스펙트로그램에 있는 주파수 빈의 수를 결정합니다.

이 구현에서는 윈도가 분석 프레임과 같은 크기가 되도록 0으로 패딩되어 있다고 가정합니다. 패딩된 윈도는 `window_function()`에서 얻을 수 있습니다. FFT 입력 버퍼는 분석 프레임보다 클 수 있으며, 보통 다음 2의 거듭제곱입니다.

참고: 이 함수는 아직 속도에 최적화되어 있지 않습니다. `librosa.stft` 및 `torchaudio.functional.transforms.Spectrogram`과 대체로 호환되지만, 스펙트로그램을 구성하는 방법이 다양하므로 더 유연합니다.

**매개변수:**

- **`waveform`** (형상이 `(length,)`인 `np.ndarray`):

    입력 파형입니다. 단일 실수 모노 파형이어야 합니다.

- **`window`** (형상이 `(frame_length,)`인 `np.ndarray`):

    적용할 윈도 함수로, 필요하면 0 패딩을 포함합니다. 실제 윈도 길이는 `frame_length`보다 짧을 수 있지만, 배열이 이미 0으로 패딩되어 있다고 가정합니다.

- **`frame_length`** (`int`):

    샘플 단위로 나타낸 분석 프레임의 길이입니다. librosa에서는 항상 `fft_length`와 같지만 여기서는 더 작은 크기도 허용합니다.

- **`hop_length`** (`int`):

    샘플 단위로 나타낸 연속된 분석 프레임 사이의 스트라이드입니다.

- **`fft_length`** (`int`, *선택*):

    샘플 단위로 나타낸 FFT 버퍼의 크기입니다. 스펙트로그램의 주파수 빈 수를 결정합니다. 최적의 속도를 위해서는 2의 거듭제곱이어야 합니다. `None`이면 `frame_length`를 사용합니다.

- **`power`** (`float`, *선택*, 기본값 1.0):

    1.0이면 진폭 스펙트로그램을, 2.0이면 파워 스펙트로그램을 반환합니다. `None`이면 복소수를 반환합니다.

- **`center`** (`bool`, *선택*, 기본값 `True`):

    프레임 `t`가 시간 `t * hop_length`를 중심으로 오도록 파형을 패딩할지 여부입니다. `False`이면 프레임 `t`는 시간 `t * hop_length`에서 시작합니다.

- **`pad_mode`** (`str`, *선택*, 기본값 `"reflect"`):

    `center`가 `True`일 때 사용하는 패딩 모드입니다. 가능한 값은 `"constant"`(0으로 패딩), `"edge"`(가장자리 값으로 패딩), `"reflect"`(거울에 비친 값으로 패딩)입니다.

- **`onesided`** (`bool`, *선택*, 기본값 `True`):

    True이면 양의 주파수만 계산하고 `fft_length // 2 + 1`개의 주파수 빈이 있는 스펙트로그램을 반환합니다. False이면 음의 주파수도 계산하고 `fft_length`개의 주파수 빈을 반환합니다.

- **`dither`** (`float`, *선택*, 기본값 0.0):

    디더링을 추가합니다. 즉 각 프레임에 작은 가우시안 노이즈를 추가합니다. 예를 들어 4.0을 사용하면 0.0을 중심으로 표준편차가 4.0인 정규 분포로 디더링을 추가하고, 0.0은 디더링을 하지 않는다는 뜻입니다. 디더링은 `mel_floor`와 비슷한 효과가 있습니다. 신호에 VAD 컷오프가 있을 때, 완전히 0인 구간이 있는 신호의 높은 log_mel_fbank 값을 줄입니다. preemphasis (`float`, *선택*) DFT 전에 프리엠퍼시스를 적용하는 저역 통과 필터의 계수입니다.

- **`mel_filters`** (형상이 `(num_freq_bins, num_mel_filters)`인 `np.ndarray`, *선택*):

    멜 필터 뱅크입니다. 제공하면 이 필터 뱅크를 적용해 멜 스펙트로그램을 만듭니다.

- **`mel_floor`** (`float`, *선택*, 기본값 1e-10):

    멜 주파수 뱅크의 최솟값입니다.

- **`log_mel`** (`str`, *선택*):

    스펙트로그램을 로그 척도로 변환하는 방법입니다. 가능한 옵션은 `None`(변환하지 않음), `"log"`(자연로그 사용), `"log10"`(상용로그 사용), `"dB"`(데시벨로 변환)입니다. `power`가 `None`이 아닐 때만 사용할 수 있습니다.

- **`reference`** (`float`, *선택*, 기본값 1.0):

    0 dB에 해당하는 입력 스펙트로그램 값을 설정합니다. 예를 들어 `np.max(spectrogram)`을 사용하면 가장 큰 부분을 0 dB로 설정합니다. 0보다 커야 합니다.

- **`min_value`** (`float`, *선택*, 기본값 `1e-10`):

    `log(0)`을 피하기 위해 데시벨로 변환하기 전에 스펙트로그램을 이 최솟값으로 클리핑합니다. 파워 스펙트로그램의 경우 기본값 `1e-10`은 최솟값 -100 dB에 해당합니다. 진폭 스펙트로그램의 경우 `1e-5` 값이 -100 dB에 해당합니다. 0보다 커야 합니다.

- **`db_range`** (`float`, *선택*):

    데시벨 단위의 최대 동적 범위를 설정합니다. 예를 들어 `db_range = 80`이면 피크 값과 가장 작은 값의 차이는 절대 80 dB를 넘지 않습니다. 0보다 커야 합니다.

- **`remove_dc_offset`** (`bool`, *선택*):

    각 프레임에서 파형의 평균을 빼며, 프리엠퍼시스 전에 적용됩니다. 멜 필터를 계산할 때 `torchaudio.compliance.kaldi.fbank`와 같은 결과를 얻으려면 `true`로 설정해야 합니다.

- **`dtype`** (`np.dtype`, *선택*, 기본값 `np.float32`):

    스펙트로그램 텐서의 데이터 타입입니다. `power`가 None이면 이 인수는 무시되고 dtype은 `np.complex64`가 됩니다.

**반환값:**

스펙트로그램이 담긴 `nd.array`. 일반 스펙트로그램이면 형상이 `(num_frequency_bins, length)`이고, 멜 스펙트로그램이면 `(num_mel_filters, length)`입니다.


### `transformers.audio_utils.power_to_db` {#transformers.audio_utils.power_to_db}

```python
transformers.audio_utils.power_to_db(
    spectrogram: np.ndarray,
    reference: float = 1.0,
    min_value: float = 1e-10,
    db_range: float | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L1368)

파워 스펙트로그램을 데시벨 척도로 변환합니다. 수치 안정성을 위해 기본적인 로그 성질을 사용해 `10 * log10(spectrogram / reference)`를 계산합니다.

(멜) 스펙트로그램에 로그 함수를 적용하는 이유는 인간이 소리의 크기를 선형 척도로 듣지 않기 때문입니다. 일반적으로 지각되는 소리의 크기를 두 배로 하려면 8배의 에너지를 투입해야 합니다. 즉 소리가 처음부터 크면 에너지가 크게 변해도 그다지 다르게 들리지 않을 수 있습니다. 이 압축 연산은 (멜) 스펙트로그램 특징을 인간이 실제로 듣는 것과 더 비슷하게 만듭니다.

`librosa.power_to_db`의 구현을 바탕으로 합니다.

**매개변수:**

- **`spectrogram`** (`np.ndarray`):

    입력 파워 (멜) 스펙트로그램입니다. 파워 스펙트로그램은 진폭을 제곱한 것입니다!

- **`reference`** (`float`, *선택*, 기본값 1.0):

    0 dB에 해당하는 입력 스펙트로그램 값을 설정합니다. 예를 들어 `np.max(spectrogram)`을 사용하면 가장 큰 부분을 0 dB로 설정합니다. 0보다 커야 합니다.

- **`min_value`** (`float`, *선택*, 기본값 `1e-10`):

    `log(0)`을 피하기 위해 데시벨로 변환하기 전에 스펙트로그램을 이 최솟값으로 클리핑합니다. 기본값 `1e-10`은 최솟값 -100 dB에 해당합니다. 0보다 커야 합니다.

- **`db_range`** (`float`, *선택*):

    데시벨 단위의 최대 동적 범위를 설정합니다. 예를 들어 `db_range = 80`이면 피크 값과 가장 작은 값의 차이는 절대 80 dB를 넘지 않습니다. 0보다 커야 합니다.

**반환값:** `np.ndarray`

데시벨 단위의 스펙트로그램


### `transformers.audio_utils.amplitude_to_db` {#transformers.audio_utils.amplitude_to_db}

```python
transformers.audio_utils.amplitude_to_db(
    spectrogram: np.ndarray,
    reference: float = 1.0,
    min_value: float = 1e-05,
    db_range: float | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/audio_utils.py#L1468)

진폭 스펙트로그램을 데시벨 척도로 변환합니다. 수치 안정성을 위해 기본적인 로그 성질을 사용해 `20 * log10(spectrogram / reference)`를 계산합니다.

(멜) 스펙트로그램에 로그 함수를 적용하는 이유는 인간이 소리의 크기를 선형 척도로 듣지 않기 때문입니다. 일반적으로 지각되는 소리의 크기를 두 배로 하려면 8배의 에너지를 투입해야 합니다. 즉 소리가 처음부터 크면 에너지가 크게 변해도 그다지 다르게 들리지 않을 수 있습니다. 이 압축 연산은 (멜) 스펙트로그램 특징을 인간이 실제로 듣는 것과 더 비슷하게 만듭니다.

**매개변수:**

- **`spectrogram`** (`np.ndarray`):

    입력 진폭 (멜) 스펙트로그램입니다.

- **`reference`** (`float`, *선택*, 기본값 1.0):

    0 dB에 해당하는 입력 스펙트로그램 값을 설정합니다. 예를 들어 `np.max(spectrogram)`을 사용하면 가장 큰 부분을 0 dB로 설정합니다. 0보다 커야 합니다.

- **`min_value`** (`float`, *선택*, 기본값 `1e-5`):

    `log(0)`을 피하기 위해 데시벨로 변환하기 전에 스펙트로그램을 이 최솟값으로 클리핑합니다. 기본값 `1e-5`는 최솟값 -100 dB에 해당합니다. 0보다 커야 합니다.

- **`db_range`** (`float`, *선택*):

    데시벨 단위의 최대 동적 범위를 설정합니다. 예를 들어 `db_range = 80`이면 피크 값과 가장 작은 값의 차이는 절대 80 dB를 넘지 않습니다. 0보다 커야 합니다.

**반환값:** `np.ndarray`

데시벨 단위의 스펙트로그램
