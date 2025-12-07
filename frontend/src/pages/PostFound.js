import ItemForm from '../components/ItemForm';
import { useNavigate } from 'react-router-dom';

export default function PostFound() {
  const navigate = useNavigate();
  
  return (
    <div>
      <ItemForm type="FOUND" onSuccess={() => navigate('/dashboard')} />
    </div>
  );
}








