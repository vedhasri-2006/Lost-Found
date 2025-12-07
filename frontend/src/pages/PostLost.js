import ItemForm from '../components/ItemForm';
import { useNavigate } from 'react-router-dom';

export default function PostLost() {
  const navigate = useNavigate();
  
  return (
    <div>
      <ItemForm type="LOST" onSuccess={() => navigate('/dashboard')} />
    </div>
  );
}

