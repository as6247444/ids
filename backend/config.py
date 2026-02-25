import os
from datetime import timedelta

# JWT Settings
SECRET_KEY = os.getenv("SECRET_KEY", "ids-super-secret-key-change-in-production-2024")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Database
DATABASE_URL = "sqlite:///./ids_app.db"

# ML Model paths
MODEL_DIR = os.path.join(os.path.dirname(__file__), "saved_models")
os.makedirs(MODEL_DIR, exist_ok=True)

# KDD Dataset
DATASET_URL = "https://kdd.ics.uci.edu/databases/kddcup99/kddcup.data_10_percent.gz"
DATASET_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DATASET_DIR, exist_ok=True)
DATASET_PATH = os.path.join(DATASET_DIR, "kddcup.data_10_percent.gz")

# Feature columns from KDD dataset
FEATURE_COLUMNS = [
    "duration", "protocol_type", "service", "flag", "src_bytes", "dst_bytes",
    "land", "wrong_fragment", "urgent", "hot", "num_failed_logins", "logged_in",
    "num_compromised", "root_shell", "su_attempted", "num_root",
    "num_file_creations", "num_shells", "num_access_files", "num_outbound_cmds",
    "is_host_login", "is_guest_login", "count", "srv_count", "serror_rate",
    "srv_serror_rate", "rerror_rate", "srv_rerror_rate", "same_srv_rate",
    "diff_srv_rate", "srv_diff_host_rate", "dst_host_count", "dst_host_srv_count",
    "dst_host_same_srv_rate", "dst_host_diff_srv_rate",
    "dst_host_same_src_port_rate", "dst_host_srv_diff_host_rate",
    "dst_host_serror_rate", "dst_host_srv_serror_rate", "dst_host_rerror_rate",
    "dst_host_srv_rerror_rate"
]

ALL_COLUMNS = FEATURE_COLUMNS + ["target"]

ATTACK_TYPES = {
    'normal': 'normal',
    'back': 'dos', 'buffer_overflow': 'u2r', 'ftp_write': 'r2l',
    'guess_passwd': 'r2l', 'imap': 'r2l', 'ipsweep': 'probe',
    'land': 'dos', 'loadmodule': 'u2r', 'multihop': 'r2l',
    'neptune': 'dos', 'nmap': 'probe', 'perl': 'u2r',
    'phf': 'r2l', 'pod': 'dos', 'portsweep': 'probe',
    'rootkit': 'u2r', 'satan': 'probe', 'smurf': 'dos',
    'spy': 'r2l', 'teardrop': 'dos', 'warezclient': 'r2l',
    'warezmaster': 'r2l',
}

CATEGORICAL_COLUMNS = ["protocol_type", "service", "flag"]
